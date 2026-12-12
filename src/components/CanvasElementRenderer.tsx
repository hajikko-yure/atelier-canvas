import React, { useEffect, useState } from 'react';
import { FONT_PAIRS, getRadiusPx } from '../data/themes';
import type { CanvasElement, DeviceViewport, ThemeConfig } from '../types/studio';

interface CanvasElementRendererProps {
  element: CanvasElement;
  theme: ThemeConfig;
  viewport: DeviceViewport;
  previewMode?: boolean;
  onUpdateProps?: (partial: Record<string, any>) => void;
}

interface InlineTextProps {
  value: string;
  editable: boolean;
  multiline?: boolean;
  className?: string;
  style?: React.CSSProperties;
  placeholder?: string;
  onCommit: (next: string) => void;
}

const InlineText: React.FC<InlineTextProps> = ({
  value,
  editable,
  multiline = false,
  className = '',
  style,
  placeholder,
  onCommit,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    if (!editing) setDraft(value);
  }, [editing, value]);

  if (editing && editable) {
    const finish = (save: boolean) => {
      setEditing(false);
      if (save && draft !== value) {
        onCommit(draft);
      } else {
        setDraft(value);
      }
    };

    const sharedClass =
      'w-full bg-white/95 text-zinc-900 rounded-md px-1.5 py-0.5 outline-none ring-2 ring-blue-500 shadow-xs';

    if (multiline) {
      return (
        <textarea
          autoFocus
          rows={Math.min(6, Math.max(2, draft.split('\n').length + 1))}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => finish(true)}
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || e.keyCode === 229) return;
            if (e.key === 'Escape') {
              e.preventDefault();
              e.stopPropagation();
              finish(false);
            } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
              e.preventDefault();
              e.stopPropagation();
              finish(true);
            }
          }}
          className={`${sharedClass} resize-y ${className}`}
          style={{ ...style, color: '#18181B' }}
        />
      );
    }

    return (
      <input
        type="text"
        autoFocus
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => finish(true)}
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing || e.keyCode === 229) return;
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            finish(false);
          } else if (e.key === 'Enter') {
            e.preventDefault();
            e.stopPropagation();
            finish(true);
          }
        }}
        className={`${sharedClass} ${className}`}
        style={{ ...style, color: '#18181B' }}
      />
    );
  }

  return (
    <span
      title={editable ? 'ダブルクリックで文字を編集' : undefined}
      onDoubleClick={(e) => {
        if (!editable) return;
        e.stopPropagation();
        setDraft(value);
        setEditing(true);
      }}
      className={`${editable ? 'inline-editable cursor-text' : ''} ${className}`}
      style={style}
    >
      {editable ? value || placeholder || '' : value}
    </span>
  );
};

function resolveShadow(
  shadowOverride: CanvasElement['style']['shadow'],
  themeShadow: ThemeConfig['elevationStyle'],
  borderColor: string
): string | undefined {
  const mode = shadowOverride && shadowOverride !== 'inherit' ? shadowOverride : themeShadow;
  switch (mode) {
    case 'none':
    case 'flat':
      return undefined;
    case 'soft':
      return '0 8px 24px -6px rgba(15, 23, 42, 0.1)';
    case 'medium':
      return '0 14px 34px -8px rgba(15, 23, 42, 0.16)';
    case 'expressive':
      return '0 18px 40px -10px rgba(15, 23, 42, 0.18)';
    case 'hard':
    case 'hard-offset':
      return `4px 4px 0px ${borderColor}`;
  }
}

export const CanvasElementRenderer: React.FC<CanvasElementRendererProps> = ({
  element,
  theme,
  viewport,
  previewMode = false,
  onUpdateProps,
}) => {
  const c = theme.colors;
  const radii = getRadiusPx(theme.radiusScale);
  const font = FONT_PAIRS.find((f) => f.id === theme.fontPair) ?? FONT_PAIRS[0];
  const s = element.style;
  const p = element.props;
  const editable = !previewMode && Boolean(onUpdateProps);

  // プレビュー再生時のインタラクティブ状態
  const [previewFaqOpen, setPreviewFaqOpen] = useState(Boolean(p.open));
  const [previewTabIdx, setPreviewTabIdx] = useState(Number(p.activeIndex) || 0);
  const [previewChipIdx, setPreviewChipIdx] = useState(Number(p.selectedIndex) || 0);
  const [previewSwitchChecked, setPreviewSwitchChecked] = useState(Boolean(p.checked));
  const [previewSliderVal, setPreviewSliderVal] = useState(
    Math.max(0, Math.min(100, Number(p.value) || 0))
  );
  const [previewNavIdx, setPreviewNavIdx] = useState(() => {
    const items = (p.items || []) as { active?: boolean }[];
    const idx = items.findIndex((it) => it.active);
    return idx >= 0 ? idx : 0;
  });
  const [previewMenuOpen, setPreviewMenuOpen] = useState(false);

  useEffect(() => {
    setPreviewFaqOpen(Boolean(p.open));
  }, [p.open, previewMode]);

  useEffect(() => {
    setPreviewTabIdx(Number(p.activeIndex) || 0);
  }, [p.activeIndex, previewMode]);

  useEffect(() => {
    setPreviewChipIdx(Number(p.selectedIndex) || 0);
  }, [p.selectedIndex, previewMode]);

  useEffect(() => {
    setPreviewSwitchChecked(Boolean(p.checked));
  }, [p.checked, previewMode]);

  useEffect(() => {
    setPreviewSliderVal(Math.max(0, Math.min(100, Number(p.value) || 0)));
  }, [p.value, previewMode]);

  useEffect(() => {
    const items = (p.items || []) as { active?: boolean }[];
    const idx = items.findIndex((it) => it.active);
    setPreviewNavIdx(idx >= 0 ? idx : 0);
  }, [p.items, previewMode]);

  useEffect(() => {
    if (!previewMode) setPreviewMenuOpen(false);
  }, [previewMode, viewport]);

  const isMobile = viewport === 'mobile';
  const cardRadius = typeof s.radius === 'number' ? s.radius : radii.card;
  const textColor = s.textColor || c.text;
  const boxShadow = resolveShadow(s.shadow, theme.elevationStyle, s.borderColor || c.text);

  const updateProp = (key: string, val: any) => {
    onUpdateProps?.({ [key]: val });
  };

  const wrapperStyle: React.CSSProperties = {
    fontFamily: font.bodyFamily,
    color: textColor,
    textAlign: s.textAlign || undefined,
    opacity: typeof s.opacity === 'number' ? s.opacity : 1,
    transform:
      s.offsetX || s.offsetY || s.rotation
        ? `translate(${s.offsetX ?? 0}px, ${s.offsetY ?? 0}px) rotate(${s.rotation ?? 0}deg)`
        : undefined,
    zIndex: s.zIndex ?? undefined,
    position: s.offsetX || s.offsetY || s.zIndex ? 'relative' : undefined,
    fontSize: s.fontScale ? `${s.fontScale}em` : undefined,
  };

  const containerStyle: React.CSSProperties = {
    backgroundColor: s.bgColor || undefined,
    backgroundImage: s.bgGradient || undefined,
    borderRadius: `${cardRadius}px`,
    padding: typeof s.padding === 'number' ? `${s.padding}px` : undefined,
    backdropFilter: s.backdropBlur ? `blur(${s.backdropBlur}px)` : undefined,
    border:
      typeof s.borderWidth === 'number' && s.borderWidth > 0
        ? `${s.borderWidth}px solid ${s.borderColor || c.border}`
        : undefined,
    boxShadow,
  };

  const defaultBorder =
    theme.borderStrength === 'none'
      ? 'none'
      : theme.borderStrength === 'hairline'
        ? `1px solid ${c.border}`
        : theme.borderStrength === 'medium'
          ? `1.5px solid ${c.border}`
          : `2.5px solid ${c.text}`;

  const renderInner = () => {
    switch (element.kind) {
      case 'web-eyebrow-heading': {
        const level = p.level || 'h1';
        const sizeClass =
          level === 'h1'
            ? isMobile
              ? 'text-2xl leading-tight'
              : 'text-4xl leading-[1.15]'
            : level === 'h2'
              ? isMobile
                ? 'text-xl leading-snug'
                : 'text-3xl leading-tight'
              : 'text-xl leading-snug';
        return (
          <div style={{ ...containerStyle, padding: containerStyle.padding ?? '4px 0' }} className="space-y-2.5">
            {(p.eyebrow || editable) && (
              <div>
                <span
                  className="inline-block text-[11px] font-bold tracking-[0.12em] uppercase px-2.5 py-1 rounded-full"
                  style={{ backgroundColor: c.primaryContainer, color: c.onPrimaryContainer }}
                >
                  <InlineText
                    value={p.eyebrow || ''}
                    editable={editable}
                    placeholder="小見出し"
                    onCommit={(val) => updateProp('eyebrow', val)}
                  />
                </span>
              </div>
            )}
            <div
              className={`font-bold tracking-tight ${sizeClass}`}
              style={{ fontFamily: font.headingFamily, color: textColor }}
            >
              <InlineText
                value={p.heading || ''}
                editable={editable}
                multiline
                placeholder="見出しを入力"
                onCommit={(val) => updateProp('heading', val)}
              />
            </div>
            {(p.subheading || editable) && (
              <p
                className="text-sm leading-relaxed max-w-2xl"
                style={{ color: c.textMuted, marginInline: s.textAlign === 'center' ? 'auto' : undefined }}
              >
                <InlineText
                  value={p.subheading || ''}
                  editable={editable}
                  multiline
                  placeholder="説明文を入力"
                  onCommit={(val) => updateProp('subheading', val)}
                />
              </p>
            )}
          </div>
        );
      }

      case 'web-paragraph':
        return (
          <p
            style={{ ...containerStyle, color: s.textColor || c.textMuted }}
            className="text-sm leading-relaxed"
          >
            <InlineText
              value={p.text || ''}
              editable={editable}
              multiline
              placeholder="本文を入力"
              onCommit={(val) => updateProp('text', val)}
            />
          </p>
        );

      case 'web-image':
        return (
          <div style={containerStyle} className="overflow-hidden">
            <div
              className="w-full overflow-hidden flex items-center justify-center"
              style={{
                borderRadius: `${cardRadius}px`,
                aspectRatio: p.aspect || '16/10',
                border: defaultBorder,
                backgroundColor: p.src ? undefined : c.surfaceContainer,
              }}
            >
              {p.src ? (
                <img
                  src={p.src}
                  alt={p.sourceName || 'ビジュアル'}
                  className="w-full h-full"
                  style={{ objectFit: p.fit || 'cover' }}
                />
              ) : (
                <div className="p-6 text-center space-y-1" style={{ color: c.textMuted }}>
                  <span className="material-symbols-rounded text-3xl opacity-60 block">image</span>
                  <div className="text-xs font-medium">画像未設定</div>
                </div>
              )}
            </div>
            {(p.caption || editable) && (
              <div className="mt-2 text-xs" style={{ color: c.textMuted }}>
                <InlineText
                  value={p.caption || ''}
                  editable={editable}
                  placeholder="キャプション"
                  onCommit={(val) => updateProp('caption', val)}
                />
              </div>
            )}
          </div>
        );

      case 'web-bento-card':
        return (
          <div
            style={{
              backgroundColor: s.bgColor || c.surfaceContainer,
              border: defaultBorder,
              borderRadius: `${cardRadius}px`,
              padding: typeof s.padding === 'number' ? `${s.padding}px` : '24px',
              boxShadow: boxShadow ?? '0 4px 16px rgba(15, 23, 42, 0.05)',
              backdropFilter: s.backdropBlur ? `blur(${s.backdropBlur}px)` : undefined,
            }}
            className="h-full flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center"
                  style={{ backgroundColor: c.primaryContainer, color: c.onPrimaryContainer }}
                >
                  <span className="material-symbols-rounded text-xl">{p.icon || 'layers'}</span>
                </div>
                {p.badge && (
                  <span
                    className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full"
                    style={{ backgroundColor: c.surfaceContainerHigh, color: c.textMuted }}
                  >
                    <InlineText
                      value={p.badge || ''}
                      editable={editable}
                      onCommit={(val) => updateProp('badge', val)}
                    />
                  </span>
                )}
              </div>
              <div className="text-lg font-bold" style={{ fontFamily: font.headingFamily }}>
                <InlineText
                  value={p.title || ''}
                  editable={editable}
                  onCommit={(val) => updateProp('title', val)}
                />
              </div>
              <p className="text-sm leading-relaxed" style={{ color: c.textMuted }}>
                <InlineText
                  value={p.body || ''}
                  editable={editable}
                  multiline
                  onCommit={(val) => updateProp('body', val)}
                />
              </p>
            </div>
            {(p.ctaText || editable) && (
              <div className="inline-flex items-center gap-1 text-xs font-semibold" style={{ color: c.primary }}>
                <InlineText
                  value={p.ctaText || ''}
                  editable={editable}
                  placeholder="リンク文字"
                  onCommit={(val) => updateProp('ctaText', val)}
                />
                {p.ctaText && <span className="material-symbols-rounded text-sm">arrow_forward</span>}
              </div>
            )}
          </div>
        );

      case 'web-stat-row': {
        const items = (p.items || []) as { value: string; label: string }[];
        const colStyle: React.CSSProperties = isMobile
          ? { gridTemplateColumns: 'minmax(0, 1fr)' }
          : { gridTemplateColumns: `repeat(${Math.max(1, Math.min(4, items.length))}, minmax(0, 1fr))` };
        return (
          <div
            style={{
              backgroundColor: s.bgColor || c.surfaceContainer,
              border: defaultBorder,
              borderRadius: `${cardRadius}px`,
              padding: typeof s.padding === 'number' ? `${s.padding}px` : '20px 24px',
              boxShadow,
              ...colStyle,
            }}
            className="grid gap-4"
          >
            {items.map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div
                  className={`${isMobile ? 'text-2xl' : 'text-3xl'} font-extrabold tracking-tight`}
                  style={{ fontFamily: font.headingFamily, color: c.primary }}
                >
                  {item.value}
                </div>
                <div className="text-xs font-medium" style={{ color: c.textMuted }}>
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        );
      }

      case 'web-pricing-card': {
        const featured = Boolean(p.featured);
        return (
          <div
            style={{
              backgroundColor: s.bgColor || (featured ? c.primaryContainer : c.surfaceContainer),
              color: featured ? c.onPrimaryContainer : textColor,
              border: featured ? `2px solid ${c.primary}` : defaultBorder,
              borderRadius: `${cardRadius}px`,
              padding: typeof s.padding === 'number' ? `${s.padding}px` : '24px',
              boxShadow,
            }}
            className="flex flex-col justify-between gap-5 h-full"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">
                  <InlineText
                    value={p.plan || ''}
                    editable={editable}
                    onCommit={(val) => updateProp('plan', val)}
                  />
                </span>
                {featured && (
                  <span
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: c.primary, color: c.onPrimary }}
                  >
                    おすすめ
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold" style={{ fontFamily: font.headingFamily }}>
                  <InlineText
                    value={p.price || ''}
                    editable={editable}
                    onCommit={(val) => updateProp('price', val)}
                  />
                </span>
                <span className="text-xs opacity-75">
                  <InlineText
                    value={p.unit || ''}
                    editable={editable}
                    onCommit={(val) => updateProp('unit', val)}
                  />
                </span>
              </div>
              <p className="text-xs leading-relaxed opacity-85">
                <InlineText
                  value={p.description || ''}
                  editable={editable}
                  multiline
                  onCommit={(val) => updateProp('description', val)}
                />
              </p>
              <ul className="space-y-1.5 pt-2">
                {((p.features || []) as string[]).map((feat, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-xs">
                    <span className="material-symbols-rounded text-base" style={{ color: c.primary }}>
                      check_circle
                    </span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
            {previewMode ? (
              <button
                type="button"
                className="w-full py-2.5 px-4 text-xs font-semibold transition-transform active:scale-[0.98]"
                style={{
                  backgroundColor: featured ? c.primary : c.surface,
                  color: featured ? c.onPrimary : c.text,
                  borderRadius: `${radii.button}px`,
                  border: featured ? 'none' : defaultBorder,
                }}
              >
                {p.ctaLabel || ''}
              </button>
            ) : (
              <div
                className="w-full py-2.5 px-4 text-xs font-semibold text-center"
                style={{
                  backgroundColor: featured ? c.primary : c.surface,
                  color: featured ? c.onPrimary : c.text,
                  borderRadius: `${radii.button}px`,
                  border: featured ? 'none' : defaultBorder,
                }}
              >
                <InlineText
                  value={p.ctaLabel || ''}
                  editable={editable}
                  onCommit={(val) => updateProp('ctaLabel', val)}
                />
              </div>
            )}
          </div>
        );
      }

      case 'web-quote':
        return (
          <div
            style={{
              backgroundColor: s.bgColor || c.surfaceContainer,
              border: defaultBorder,
              borderRadius: `${cardRadius}px`,
              padding: typeof s.padding === 'number' ? `${s.padding}px` : '22px 24px',
              boxShadow,
            }}
            className="space-y-3"
          >
            <span className="material-symbols-rounded text-2xl" style={{ color: c.primary }}>
              format_quote
            </span>
            <p className="text-sm leading-relaxed font-medium" style={{ fontFamily: font.headingFamily }}>
              <InlineText
                value={p.quote || ''}
                editable={editable}
                multiline
                onCommit={(val) => updateProp('quote', val)}
              />
            </p>
            <div className="text-xs" style={{ color: c.textMuted }}>
              <strong style={{ color: textColor }}>
                <InlineText
                  value={p.author || ''}
                  editable={editable}
                  onCommit={(val) => updateProp('author', val)}
                />
              </strong>
              {' — '}
              <InlineText
                value={p.role || ''}
                editable={editable}
                onCommit={(val) => updateProp('role', val)}
              />
            </div>
          </div>
        );

      case 'web-faq': {
        const isOpen = previewMode ? previewFaqOpen : Boolean(p.open);
        return (
          <div
            onClick={() => {
              if (previewMode) setPreviewFaqOpen((o) => !o);
            }}
            style={{
              backgroundColor: s.bgColor || c.surface,
              border: defaultBorder,
              borderRadius: `${Math.min(cardRadius, 18)}px`,
              padding: typeof s.padding === 'number' ? `${s.padding}px` : '16px 20px',
            }}
            className={previewMode ? 'cursor-pointer select-none transition-colors' : ''}
          >
            <div className="flex items-center justify-between gap-2 font-semibold text-sm">
              <span>
                <InlineText
                  value={p.question || ''}
                  editable={editable}
                  onCommit={(val) => updateProp('question', val)}
                />
              </span>
              <span className="material-symbols-rounded text-lg shrink-0" style={{ color: c.primary }}>
                {isOpen ? 'expand_less' : 'expand_more'}
              </span>
            </div>
            {isOpen && (
              <p className="mt-2 text-xs leading-relaxed" style={{ color: c.textMuted }}>
                <InlineText
                  value={p.answer || ''}
                  editable={editable}
                  multiline
                  onCommit={(val) => updateProp('answer', val)}
                />
              </p>
            )}
          </div>
        );
      }

      case 'web-footer':
        return (
          <div
            style={{ ...containerStyle }}
            className={`flex justify-between gap-4 pt-2 ${
              isMobile ? 'flex-col items-start' : 'flex-row items-center'
            }`}
          >
            <div className="space-y-1">
              <div className="font-bold text-base" style={{ fontFamily: font.headingFamily }}>
                <InlineText
                  value={p.brand || ''}
                  editable={editable}
                  onCommit={(val) => updateProp('brand', val)}
                />
              </div>
              <div className="text-xs" style={{ color: c.textMuted }}>
                <InlineText
                  value={p.tagline || ''}
                  editable={editable}
                  onCommit={(val) => updateProp('tagline', val)}
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-4 text-xs" style={{ color: c.textMuted }}>
              {((p.links || []) as string[]).map((lk, i) => (
                <span key={i}>{lk}</span>
              ))}
            </div>
            <div className="text-[11px]" style={{ color: c.textMuted }}>
              {p.copyright}
            </div>
          </div>
        );

      case 'web-spacer':
        return (
          <div
            className="flex items-center justify-center"
            style={{ height: `${p.height || 24}px` }}
          >
            {p.showLine && <div className="w-full h-px" style={{ backgroundColor: c.border }} />}
          </div>
        );

      case 'm3-top-app-bar': {
        const navLinks = (p.links || []) as string[];
        const showBurger = Boolean(p.showMenuIcon) || (isMobile && navLinks.length > 0);
        return (
          <div className="space-y-2">
            <div
              style={{
                backgroundColor: s.bgColor || c.surfaceContainer,
                border: defaultBorder,
                borderRadius: `${Math.min(cardRadius, 20)}px`,
                padding: '10px 16px',
              }}
              className="flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5">
                {showBurger && (
                  <button
                    type="button"
                    aria-label="メニューを開く"
                    onClick={(e) => {
                      if (!previewMode || navLinks.length === 0) return;
                      e.stopPropagation();
                      setPreviewMenuOpen((v) => !v);
                    }}
                    className={`flex items-center justify-center rounded-lg ${
                      previewMode && navLinks.length > 0 ? 'p-1 hover:bg-black/5 cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    <span className="material-symbols-rounded text-xl" style={{ color: textColor }}>
                      {previewMenuOpen ? 'close' : 'menu'}
                    </span>
                  </button>
                )}
                <span className="font-bold text-sm" style={{ fontFamily: font.headingFamily }}>
                  <InlineText
                    value={p.title || ''}
                    editable={editable}
                    onCommit={(val) => updateProp('title', val)}
                  />
                </span>
              </div>
              {!isMobile && (
                <div className="flex items-center gap-5 text-xs font-medium" style={{ color: c.textMuted }}>
                  {navLinks.map((lk, i) => (
                    <span key={i}>{lk}</span>
                  ))}
                </div>
              )}
              <span
                className="text-xs font-semibold px-3.5 py-1.5"
                style={{
                  backgroundColor: c.primary,
                  color: c.onPrimary,
                  borderRadius: `${radii.button}px`,
                }}
              >
                <InlineText
                  value={p.actionLabel || ''}
                  editable={editable}
                  onCommit={(val) => updateProp('actionLabel', val)}
                />
              </span>
            </div>
            {isMobile && previewMode && previewMenuOpen && navLinks.length > 0 && (
              <div
                style={{
                  backgroundColor: s.bgColor || c.surface,
                  border: defaultBorder,
                  borderRadius: `${Math.min(cardRadius, 16)}px`,
                }}
                className="p-2 flex flex-col gap-1 shadow-md"
              >
                {navLinks.map((lk, i) => (
                  <div
                    key={i}
                    className="px-3 py-2 rounded-lg text-xs font-medium"
                    style={{ color: textColor }}
                  >
                    {lk}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }

      case 'm3-nav-bar': {
        const items = (p.items || []) as { icon: string; label: string; active: boolean }[];
        return (
          <div
            style={{
              backgroundColor: s.bgColor || c.surfaceContainerHigh,
              borderRadius: `${Math.min(cardRadius, 24)}px`,
              padding: '8px 12px',
              gridTemplateColumns: `repeat(${Math.max(1, items.length)}, minmax(0, 1fr))`,
            }}
            className="grid gap-1"
          >
            {items.map((it, idx) => {
              const active = previewMode ? idx === previewNavIdx : Boolean(it.active);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (previewMode) setPreviewNavIdx(idx);
                  }}
                  className={`flex flex-col items-center gap-0.5 py-1 ${
                    previewMode ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  <div
                    className="px-4 py-1 rounded-full flex items-center justify-center transition-colors"
                    style={{
                      backgroundColor: active ? c.primaryContainer : 'transparent',
                      color: active ? c.onPrimaryContainer : c.textMuted,
                    }}
                  >
                    <span className="material-symbols-rounded text-lg">{it.icon || 'circle'}</span>
                  </div>
                  <span
                    className="text-[10px] font-medium truncate max-w-full"
                    style={{ color: active ? textColor : c.textMuted }}
                  >
                    {it.label}
                  </span>
                </button>
              );
            })}
          </div>
        );
      }

      case 'm3-button': {
        const variant = p.variant || 'filled';
        const btnStyle: React.CSSProperties =
          variant === 'filled'
            ? { backgroundColor: c.primary, color: c.onPrimary }
            : variant === 'tonal'
              ? { backgroundColor: c.secondaryContainer, color: c.onPrimaryContainer }
              : variant === 'outlined'
                ? { backgroundColor: 'transparent', color: c.primary, border: `1.5px solid ${c.primary}` }
                : { backgroundColor: 'transparent', color: c.primary };
        return (
          <div style={{ textAlign: s.textAlign || 'left' }}>
            <span
              className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold shadow-xs ${
                previewMode ? 'cursor-pointer transition-transform active:scale-95' : ''
              }`}
              style={{
                ...btnStyle,
                borderRadius: `${radii.button}px`,
              }}
            >
              {p.icon && <span className="material-symbols-rounded text-base">{p.icon}</span>}
              <InlineText
                value={p.text || ''}
                editable={editable}
                onCommit={(val) => updateProp('text', val)}
              />
            </span>
          </div>
        );
      }

      case 'm3-button-group':
        return (
          <div
            className="flex flex-wrap items-center gap-2"
            style={{
              justifyContent:
                s.textAlign === 'center' ? 'center' : s.textAlign === 'right' ? 'flex-end' : 'flex-start',
            }}
          >
            <span
              className={`inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold ${
                previewMode ? 'cursor-pointer transition-transform active:scale-95' : ''
              }`}
              style={{
                backgroundColor: c.primary,
                color: c.onPrimary,
                borderRadius: `${radii.button}px`,
              }}
            >
              {p.primaryIcon && <span className="material-symbols-rounded text-base">{p.primaryIcon}</span>}
              <InlineText
                value={p.primaryText || ''}
                editable={editable}
                onCommit={(val) => updateProp('primaryText', val)}
              />
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold ${
                previewMode ? 'cursor-pointer transition-transform active:scale-95' : ''
              }`}
              style={{
                backgroundColor: c.secondaryContainer,
                color: c.onPrimaryContainer,
                borderRadius: `${radii.button}px`,
              }}
            >
              {p.secondaryIcon && <span className="material-symbols-rounded text-base">{p.secondaryIcon}</span>}
              <InlineText
                value={p.secondaryText || ''}
                editable={editable}
                onCommit={(val) => updateProp('secondaryText', val)}
              />
            </span>
          </div>
        );

      case 'm3-fab':
        return (
          <div style={{ textAlign: s.textAlign || 'right' }}>
            <span
              className={`inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold shadow-md ${
                previewMode ? 'cursor-pointer transition-transform active:scale-95' : ''
              }`}
              style={{
                backgroundColor: c.primaryContainer,
                color: c.onPrimaryContainer,
                borderRadius: `${p.extended ? 16 : 999}px`,
              }}
            >
              <span className="material-symbols-rounded text-lg">{p.icon || 'edit'}</span>
              {p.extended && (
                <InlineText
                  value={p.label || ''}
                  editable={editable}
                  onCommit={(val) => updateProp('label', val)}
                />
              )}
            </span>
          </div>
        );

      case 'm3-chip-group': {
        const currentSelected = previewMode ? previewChipIdx : Number(p.selectedIndex) || 0;
        return (
          <div className="flex flex-wrap gap-2">
            {((p.chips || []) as string[]).map((chip, idx) => {
              const selected = idx === currentSelected;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (previewMode) setPreviewChipIdx(idx);
                  }}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium transition-colors ${
                    previewMode ? 'cursor-pointer' : 'cursor-default'
                  }`}
                  style={{
                    backgroundColor: selected ? c.primaryContainer : c.surface,
                    color: selected ? c.onPrimaryContainer : c.textMuted,
                    border: selected ? 'none' : `1px solid ${c.border}`,
                    borderRadius: `${radii.chip}px`,
                  }}
                >
                  {selected && <span className="material-symbols-rounded text-sm">check</span>}
                  <span>{chip}</span>
                </button>
              );
            })}
          </div>
        );
      }

      case 'm3-search-bar':
        return (
          <div
            className="flex items-center gap-2.5 px-4 py-2.5 rounded-full text-xs"
            style={{
              backgroundColor: s.bgColor || c.surfaceContainerHigh,
              color: c.textMuted,
              border: defaultBorder,
            }}
          >
            <span className="material-symbols-rounded text-lg">search</span>
            <span className="flex-1 truncate">
              <InlineText
                value={p.placeholder || ''}
                editable={editable}
                onCommit={(val) => updateProp('placeholder', val)}
              />
            </span>
            <span className="material-symbols-rounded text-lg">tune</span>
          </div>
        );

      case 'm3-tabs': {
        const tabs = (p.tabs || []) as string[];
        const activeIdx = previewMode ? previewTabIdx : Number(p.activeIndex) || 0;
        return (
          <div className="flex border-b" style={{ borderColor: c.border }}>
            {tabs.map((tab, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (previewMode) setPreviewTabIdx(idx);
                  }}
                  className={`flex-1 text-center py-2 text-xs font-semibold relative transition-colors ${
                    previewMode ? 'cursor-pointer' : 'cursor-default'
                  }`}
                  style={{ color: active ? c.primary : c.textMuted }}
                >
                  {tab}
                  {active && (
                    <div
                      className="h-0.5 w-10 mx-auto mt-1.5 rounded-full"
                      style={{ backgroundColor: c.primary }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        );
      }

      case 'm3-card': {
        const variant = p.variant || 'tonal';
        const bg =
          variant === 'tonal'
            ? c.surfaceContainerHigh
            : variant === 'elevated'
              ? c.surface
              : 'transparent';
        return (
          <div
            style={{
              backgroundColor: s.bgColor || bg,
              border: variant === 'outlined' ? `1px solid ${c.border}` : defaultBorder,
              borderRadius: `${cardRadius}px`,
              padding: typeof s.padding === 'number' ? `${s.padding}px` : '22px',
              boxShadow: variant === 'elevated' ? '0 10px 26px rgba(15,23,42,0.1)' : boxShadow,
            }}
            className="h-full flex flex-col justify-between gap-3"
          >
            <div className="space-y-2">
              {(p.eyebrow || editable) && (
                <div className="text-[11px] font-bold tracking-wider uppercase" style={{ color: c.primary }}>
                  <InlineText
                    value={p.eyebrow || ''}
                    editable={editable}
                    placeholder="ラベル"
                    onCommit={(val) => updateProp('eyebrow', val)}
                  />
                </div>
              )}
              <div className="text-base font-bold" style={{ fontFamily: font.headingFamily }}>
                <InlineText
                  value={p.title || ''}
                  editable={editable}
                  onCommit={(val) => updateProp('title', val)}
                />
              </div>
              <p className="text-xs leading-relaxed" style={{ color: c.textMuted }}>
                <InlineText
                  value={p.body || ''}
                  editable={editable}
                  multiline
                  onCommit={(val) => updateProp('body', val)}
                />
              </p>
            </div>
            {(p.actionText || editable) && (
              <div className="text-xs font-semibold" style={{ color: c.primary }}>
                <InlineText
                  value={p.actionText || ''}
                  editable={editable}
                  placeholder="操作ラベル"
                  onCommit={(val) => updateProp('actionText', val)}
                />
                {p.actionText && ' →'}
              </div>
            )}
          </div>
        );
      }

      case 'm3-list': {
        const items = (p.items || []) as { icon: string; title: string; subtitle: string }[];
        return (
          <div className="space-y-2">
            {items.map((it, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 px-3.5 py-2.5"
                style={{
                  backgroundColor: s.bgColor || c.surfaceContainer,
                  borderRadius: `${Math.min(cardRadius, 18)}px`,
                  border: defaultBorder,
                }}
              >
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: c.primaryContainer, color: c.onPrimaryContainer }}
                >
                  <span className="material-symbols-rounded text-lg">{it.icon || 'star'}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold truncate">{it.title}</div>
                  <div className="text-[11px] truncate" style={{ color: c.textMuted }}>
                    {it.subtitle}
                  </div>
                </div>
                <span className="material-symbols-rounded text-base" style={{ color: c.textMuted }}>
                  chevron_right
                </span>
              </div>
            ))}
          </div>
        );
      }

      case 'm3-snackbar':
        return (
          <div
            className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl text-xs shadow-md"
            style={{
              backgroundColor: theme.darkSurface ? '#F8FAFC' : '#1F2421',
              color: theme.darkSurface ? '#0F172A' : '#F4F4F0',
            }}
          >
            <span>
              <InlineText
                value={p.message || ''}
                editable={editable}
                onCommit={(val) => updateProp('message', val)}
              />
            </span>
            <span
              className="font-semibold shrink-0"
              style={{ color: theme.darkSurface ? c.primary : c.primaryContainer }}
            >
              <InlineText
                value={p.actionLabel || ''}
                editable={editable}
                onCommit={(val) => updateProp('actionLabel', val)}
              />
            </span>
          </div>
        );

      case 'm3-input':
        return (
          <div className="space-y-1">
            <div
              className="px-3.5 py-2.5 rounded-xl border text-xs"
              style={{
                backgroundColor: c.surface,
                borderColor: c.border,
              }}
            >
              <div className="text-[10px] font-medium mb-0.5" style={{ color: c.primary }}>
                <InlineText
                  value={p.label || ''}
                  editable={editable}
                  onCommit={(val) => updateProp('label', val)}
                />
              </div>
              {previewMode ? (
                <input
                  type="text"
                  placeholder={p.placeholder}
                  className="w-full bg-transparent outline-none text-xs"
                  style={{ color: textColor }}
                />
              ) : (
                <div style={{ color: c.textMuted }}>{p.placeholder}</div>
              )}
            </div>
            {p.helper && (
              <div className="text-[10px] px-1" style={{ color: c.textMuted }}>
                <InlineText
                  value={p.helper || ''}
                  editable={editable}
                  onCommit={(val) => updateProp('helper', val)}
                />
              </div>
            )}
          </div>
        );

      case 'm3-switch': {
        const checked = previewMode ? previewSwitchChecked : Boolean(p.checked);
        return (
          <div
            onClick={() => {
              if (previewMode) setPreviewSwitchChecked((v) => !v);
            }}
            className={`flex items-center justify-between gap-3 px-4 py-3 ${
              previewMode ? 'cursor-pointer select-none' : ''
            }`}
            style={{
              backgroundColor: s.bgColor || c.surfaceContainer,
              borderRadius: `${Math.min(cardRadius, 18)}px`,
              border: defaultBorder,
            }}
          >
            <div>
              <div className="text-xs font-semibold">
                <InlineText
                  value={p.title || ''}
                  editable={editable}
                  onCommit={(val) => updateProp('title', val)}
                />
              </div>
              <div className="text-[11px]" style={{ color: c.textMuted }}>
                <InlineText
                  value={p.subtitle || ''}
                  editable={editable}
                  onCommit={(val) => updateProp('subtitle', val)}
                />
              </div>
            </div>
            <div
              className="w-11 h-6 rounded-full p-0.5 flex items-center transition-colors shrink-0"
              style={{
                backgroundColor: checked ? c.primary : c.border,
                justifyContent: checked ? 'flex-end' : 'flex-start',
              }}
            >
              <div className="w-5 h-5 rounded-full bg-white shadow-xs" />
            </div>
          </div>
        );
      }

      case 'm3-slider': {
        const clampedVal = Math.max(
          0,
          Math.min(100, previewMode ? previewSliderVal : Number(p.value) || 0)
        );
        return (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span>
                <InlineText
                  value={p.label || ''}
                  editable={editable}
                  onCommit={(val) => updateProp('label', val)}
                />
              </span>
              <span className="font-mono" style={{ color: c.primary }}>
                {clampedVal}%
              </span>
            </div>
            {previewMode ? (
              <input
                type="range"
                min={0}
                max={100}
                value={clampedVal}
                onChange={(e) => setPreviewSliderVal(Number(e.target.value))}
                className="w-full h-2 cursor-pointer"
                style={{ accentColor: c.primary }}
              />
            ) : (
              <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: c.surfaceContainerHigh }}>
                <div
                  className="h-full rounded-full"
                  style={{ width: `${clampedVal}%`, backgroundColor: c.primary }}
                />
              </div>
            )}
          </div>
        );
      }

      case 'm3-progress': {
        const clampedVal = Math.max(0, Math.min(100, Number(p.value) || 0));
        return (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <span>
                <InlineText
                  value={p.label || ''}
                  editable={editable}
                  onCommit={(val) => updateProp('label', val)}
                />
              </span>
              <span>{clampedVal}%</span>
            </div>
            <div className="h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: c.primaryContainer }}>
              <div
                className="h-full rounded-full"
                style={{ width: `${clampedVal}%`, backgroundColor: c.primary }}
              />
            </div>
          </div>
        );
      }
    }
  };

  return <div style={wrapperStyle}>{renderInner()}</div>;
};
