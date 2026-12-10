import React from 'react';
import { FONT_PAIRS, getRadiusPx } from '../data/themes';
import type { CanvasElement, DeviceViewport, ThemeConfig } from '../types/studio';

interface CanvasElementRendererProps {
  element: CanvasElement;
  theme: ThemeConfig;
  viewport: DeviceViewport;
  previewMode?: boolean;
}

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
      return '0 8px 24px -6px rgba(15, 23, 42, 0.12)';
    case 'medium':
      return '0 14px 34px -8px rgba(15, 23, 42, 0.18)';
    case 'expressive':
      return '0 18px 40px -10px rgba(30, 27, 75, 0.22)';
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
}) => {
  const c = theme.colors;
  const radii = getRadiusPx(theme.radiusScale);
  const font = FONT_PAIRS.find((f) => f.id === theme.fontPair) ?? FONT_PAIRS[0];
  const s = element.style;
  const p = element.props;

  const isMobile = viewport === 'mobile';
  const cardRadius = typeof s.radius === 'number' ? s.radius : radii.card;
  const textColor = s.textColor || c.text;
  const boxShadow = resolveShadow(s.shadow, theme.elevationStyle, s.borderColor || c.text);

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
            {p.eyebrow && (
              <div
                className="inline-block text-[11px] font-bold tracking-[0.14em] uppercase px-2.5 py-1 rounded-full"
                style={{ backgroundColor: c.primaryContainer, color: c.onPrimaryContainer }}
              >
                {p.eyebrow}
              </div>
            )}
            <div
              className={`font-bold tracking-tight ${sizeClass}`}
              style={{ fontFamily: font.headingFamily, color: textColor }}
            >
              {p.heading}
            </div>
            {p.subheading && (
              <p className="text-sm leading-relaxed max-w-2xl" style={{ color: c.textMuted, marginInline: s.textAlign === 'center' ? 'auto' : undefined }}>
                {p.subheading}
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
            {p.text}
          </p>
        );

      case 'web-image':
        return (
          <div style={containerStyle} className="overflow-hidden">
            <div
              className="w-full overflow-hidden"
              style={{
                borderRadius: `${cardRadius}px`,
                aspectRatio: p.aspect || '16/10',
                border: defaultBorder,
              }}
            >
              <img
                src={p.src}
                alt={p.sourceName || 'ビジュアル'}
                className="w-full h-full"
                style={{ objectFit: p.fit || 'cover' }}
              />
            </div>
            {p.caption && (
              <div className="mt-2 text-xs" style={{ color: c.textMuted }}>
                {p.caption}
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
                    {p.badge}
                  </span>
                )}
              </div>
              <div className="text-lg font-bold" style={{ fontFamily: font.headingFamily }}>
                {p.title}
              </div>
              <p className="text-sm leading-relaxed" style={{ color: c.textMuted }}>
                {p.body}
              </p>
            </div>
            {p.ctaText && (
              <div className="inline-flex items-center gap-1 text-xs font-semibold" style={{ color: c.primary }}>
                <span>{p.ctaText}</span>
                <span className="material-symbols-rounded text-sm">arrow_forward</span>
              </div>
            )}
          </div>
        );

      case 'web-stat-row': {
        const items = (p.items || []) as { value: string; label: string }[];
        return (
          <div
            style={{
              backgroundColor: s.bgColor || c.surfaceContainer,
              border: defaultBorder,
              borderRadius: `${cardRadius}px`,
              padding: typeof s.padding === 'number' ? `${s.padding}px` : '20px 24px',
              boxShadow,
            }}
            className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}
          >
            {items.map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div
                  className="text-2xl md:text-3xl font-extrabold tracking-tight"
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
                <span className="text-sm font-bold">{p.plan}</span>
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
                  {p.price}
                </span>
                <span className="text-xs opacity-75">{p.unit}</span>
              </div>
              <p className="text-xs leading-relaxed opacity-85">{p.description}</p>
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
              {p.ctaLabel}
            </button>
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
              {p.quote}
            </p>
            <div className="text-xs" style={{ color: c.textMuted }}>
              <strong style={{ color: textColor }}>{p.author}</strong> — {p.role}
            </div>
          </div>
        );

      case 'web-faq':
        return (
          <div
            style={{
              backgroundColor: s.bgColor || c.surface,
              border: defaultBorder,
              borderRadius: `${Math.min(cardRadius, 18)}px`,
              padding: typeof s.padding === 'number' ? `${s.padding}px` : '16px 20px',
            }}
          >
            <div className="flex items-center justify-between gap-2 font-semibold text-sm">
              <span>{p.question}</span>
              <span className="material-symbols-rounded text-lg" style={{ color: c.primary }}>
                {p.open ? 'expand_less' : 'expand_more'}
              </span>
            </div>
            {(p.open || previewMode) && (
              <p className="mt-2 text-xs leading-relaxed" style={{ color: c.textMuted }}>
                {p.answer}
              </p>
            )}
          </div>
        );

      case 'web-footer':
        return (
          <div
            style={{ ...containerStyle }}
            className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2"
          >
            <div className="space-y-1">
              <div className="font-bold text-base" style={{ fontFamily: font.headingFamily }}>
                {p.brand}
              </div>
              <div className="text-xs" style={{ color: c.textMuted }}>
                {p.tagline}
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

      case 'm3-top-app-bar':
        return (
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
              {p.showMenuIcon && (
                <span className="material-symbols-rounded text-xl" style={{ color: textColor }}>
                  menu
                </span>
              )}
              <span className="font-bold text-sm" style={{ fontFamily: font.headingFamily }}>
                {p.title}
              </span>
            </div>
            {!isMobile && (
              <div className="flex items-center gap-5 text-xs font-medium" style={{ color: c.textMuted }}>
                {((p.links || []) as string[]).map((lk, i) => (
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
              {p.actionLabel}
            </span>
          </div>
        );

      case 'm3-nav-bar': {
        const items = (p.items || []) as { icon: string; label: string; active: boolean }[];
        return (
          <div
            style={{
              backgroundColor: s.bgColor || c.surfaceContainerHigh,
              borderRadius: `${Math.min(cardRadius, 24)}px`,
              padding: '8px 12px',
            }}
            className="grid grid-cols-4 gap-1"
          >
            {items.map((it, idx) => (
              <div key={idx} className="flex flex-col items-center gap-0.5 py-1">
                <div
                  className="px-4 py-1 rounded-full flex items-center justify-center"
                  style={{
                    backgroundColor: it.active ? c.primaryContainer : 'transparent',
                    color: it.active ? c.onPrimaryContainer : c.textMuted,
                  }}
                >
                  <span className="material-symbols-rounded text-lg">{it.icon}</span>
                </div>
                <span
                  className="text-[10px] font-medium"
                  style={{ color: it.active ? textColor : c.textMuted }}
                >
                  {it.label}
                </span>
              </div>
            ))}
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
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold shadow-xs"
              style={{
                ...btnStyle,
                borderRadius: `${radii.button}px`,
              }}
            >
              {p.icon && <span className="material-symbols-rounded text-base">{p.icon}</span>}
              <span>{p.text}</span>
            </span>
          </div>
        );
      }

      case 'm3-button-group':
        return (
          <div
            className="flex flex-wrap items-center gap-2"
            style={{ justifyContent: s.textAlign === 'center' ? 'center' : s.textAlign === 'right' ? 'flex-end' : 'flex-start' }}
          >
            <span
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold"
              style={{
                backgroundColor: c.primary,
                color: c.onPrimary,
                borderRadius: `${radii.button}px`,
              }}
            >
              {p.primaryIcon && <span className="material-symbols-rounded text-base">{p.primaryIcon}</span>}
              <span>{p.primaryText}</span>
            </span>
            <span
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold"
              style={{
                backgroundColor: c.secondaryContainer,
                color: c.onPrimaryContainer,
                borderRadius: `${radii.button}px`,
              }}
            >
              {p.secondaryIcon && <span className="material-symbols-rounded text-base">{p.secondaryIcon}</span>}
              <span>{p.secondaryText}</span>
            </span>
          </div>
        );

      case 'm3-fab':
        return (
          <div style={{ textAlign: s.textAlign || 'right' }}>
            <span
              className="inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold shadow-md"
              style={{
                backgroundColor: c.primaryContainer,
                color: c.onPrimaryContainer,
                borderRadius: `${p.extended ? 16 : 999}px`,
              }}
            >
              <span className="material-symbols-rounded text-lg">{p.icon || 'edit'}</span>
              {p.extended && <span>{p.label}</span>}
            </span>
          </div>
        );

      case 'm3-chip-group':
        return (
          <div className="flex flex-wrap gap-2">
            {((p.chips || []) as string[]).map((chip, idx) => {
              const selected = idx === p.selectedIndex;
              return (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium"
                  style={{
                    backgroundColor: selected ? c.primaryContainer : c.surface,
                    color: selected ? c.onPrimaryContainer : c.textMuted,
                    border: selected ? 'none' : `1px solid ${c.border}`,
                    borderRadius: `${radii.chip}px`,
                  }}
                >
                  {selected && <span className="material-symbols-rounded text-sm">check</span>}
                  <span>{chip}</span>
                </span>
              );
            })}
          </div>
        );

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
            <span className="flex-1 truncate">{p.placeholder}</span>
            <span className="material-symbols-rounded text-lg">tune</span>
          </div>
        );

      case 'm3-tabs':
        return (
          <div className="flex border-b" style={{ borderColor: c.border }}>
            {((p.tabs || []) as string[]).map((tab, idx) => {
              const active = idx === p.activeIndex;
              return (
                <div
                  key={idx}
                  className="flex-1 text-center py-2 text-xs font-semibold relative"
                  style={{ color: active ? c.primary : c.textMuted }}
                >
                  {tab}
                  {active && (
                    <div
                      className="h-0.5 w-10 mx-auto mt-1.5 rounded-full"
                      style={{ backgroundColor: c.primary }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        );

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
              {p.eyebrow && (
                <div className="text-[11px] font-bold tracking-wider uppercase" style={{ color: c.primary }}>
                  {p.eyebrow}
                </div>
              )}
              <div className="text-base font-bold" style={{ fontFamily: font.headingFamily }}>
                {p.title}
              </div>
              <p className="text-xs leading-relaxed" style={{ color: c.textMuted }}>
                {p.body}
              </p>
            </div>
            {p.actionText && (
              <div className="text-xs font-semibold" style={{ color: c.primary }}>
                {p.actionText} →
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
              backgroundColor: theme.darkSurface ? '#F8FAFC' : '#322F35',
              color: theme.darkSurface ? '#0F172A' : '#F5EFF7',
            }}
          >
            <span>{p.message}</span>
            <span className="font-semibold" style={{ color: theme.darkSurface ? c.primary : '#D0BCFF' }}>
              {p.actionLabel}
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
                {p.label}
              </div>
              <div style={{ color: c.textMuted }}>{p.placeholder}</div>
            </div>
            {p.helper && (
              <div className="text-[10px] px-1" style={{ color: c.textMuted }}>
                {p.helper}
              </div>
            )}
          </div>
        );

      case 'm3-switch':
        return (
          <div
            className="flex items-center justify-between gap-3 px-4 py-3"
            style={{
              backgroundColor: s.bgColor || c.surfaceContainer,
              borderRadius: `${Math.min(cardRadius, 18)}px`,
              border: defaultBorder,
            }}
          >
            <div>
              <div className="text-xs font-semibold">{p.title}</div>
              <div className="text-[11px]" style={{ color: c.textMuted }}>
                {p.subtitle}
              </div>
            </div>
            <div
              className="w-11 h-6 rounded-full p-0.5 flex items-center transition-colors shrink-0"
              style={{
                backgroundColor: p.checked ? c.primary : c.border,
                justifyContent: p.checked ? 'flex-end' : 'flex-start',
              }}
            >
              <div className="w-5 h-5 rounded-full bg-white shadow-xs" />
            </div>
          </div>
        );

      case 'm3-slider':
        return (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span>{p.label}</span>
              <span className="font-mono" style={{ color: c.primary }}>
                {p.value}%
              </span>
            </div>
            <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: c.surfaceContainerHigh }}>
              <div
                className="h-full rounded-full"
                style={{ width: `${p.value}%`, backgroundColor: c.primary }}
              />
            </div>
          </div>
        );

      case 'm3-progress':
        return (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <span>{p.label}</span>
              <span>{p.value}%</span>
            </div>
            <div className="h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: c.primaryContainer }}>
              <div
                className="h-full rounded-full"
                style={{ width: `${p.value}%`, backgroundColor: c.primary }}
              />
            </div>
          </div>
        );
    }
  };

  return <div style={wrapperStyle}>{renderInner()}</div>;
};
