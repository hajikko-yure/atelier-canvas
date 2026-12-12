import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileCode2,
  ImagePlus,
  Palette,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  Sliders,
  Trash2,
} from 'lucide-react';
import { BUILTIN_ART_PRESETS } from '../data/patterns';
import type {
  CanvasElement,
  DividerKind,
  ElementStyleOverride,
  ProjectDocument,
  SectionBlock,
  SectionLayout,
  SelectionTarget,
} from '../types/studio';
import { generateDesignPrompt } from '../utils/promptGenerator';
import { exportPromptMarkdown } from '../utils/storage';
import { BackgroundEditor } from './BackgroundEditor';
import { IconPicker } from './IconPicker';

interface RightPanelProps {
  open: boolean;
  isCompactScreen: boolean;
  activeTab: 'edit' | 'prompt';
  doc: ProjectDocument;
  selection: SelectionTarget;
  onToggleOpen: () => void;
  onSelectTab: (tab: 'edit' | 'prompt') => void;
  onSelectTarget: (target: SelectionTarget) => void;
  onOpenPageBackground: () => void;
  onUpdateDocMeta: (partial: Partial<ProjectDocument>) => void;
  onUpdateSection: (sectionId: string, updater: (sec: SectionBlock) => SectionBlock) => void;
  onUpdateElement: (
    sectionId: string,
    elementId: string,
    updater: (el: CanvasElement) => CanvasElement
  ) => void;
  onNotify: (msg: string) => void;
}

function safeColorHex(raw: string, fallback = '#18181B'): string {
  return /^#[0-9A-Fa-f]{6}$/.test(raw) ? raw : fallback;
}

const DelimitedListInput: React.FC<{
  value: string[];
  delimiter: ',' | '\n';
  multiline?: boolean;
  rows?: number;
  placeholder?: string;
  ariaLabel?: string;
  onCommit: (next: string[]) => void;
}> = ({ value, delimiter, multiline = false, rows = 3, placeholder, ariaLabel, onCommit }) => {
  const joinStr = delimiter === ',' ? ', ' : '\n';
  const [focused, setFocused] = useState(false);
  const [rawText, setRawText] = useState(() => value.join(joinStr));

  useEffect(() => {
    if (!focused) {
      setRawText(value.join(joinStr));
    }
  }, [focused, joinStr, value]);

  const parse = (text: string) =>
    text
      .split(delimiter)
      .map((v) => v.trim())
      .filter(Boolean);

  const handleChange = (nextText: string) => {
    setRawText(nextText);
    onCommit(parse(nextText));
  };

  const handleBlur = () => {
    setFocused(false);
    const parsed = parse(rawText);
    setRawText(parsed.join(joinStr));
  };

  if (multiline) {
    return (
      <textarea
        rows={rows}
        aria-label={ariaLabel}
        value={rawText}
        placeholder={placeholder}
        onFocus={() => setFocused(true)}
        onBlur={handleBlur}
        onChange={(e) => handleChange(e.target.value)}
        className="studio-input text-xs"
      />
    );
  }

  return (
    <input
      type="text"
      aria-label={ariaLabel}
      value={rawText}
      placeholder={placeholder}
      onFocus={() => setFocused(true)}
      onBlur={handleBlur}
      onChange={(e) => handleChange(e.target.value)}
      className="studio-input text-xs"
    />
  );
};

const ImageUrlInput: React.FC<{
  value: string;
  onCommitUrl: (url: string) => void;
}> = ({ value, onCommitUrl }) => {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    if (!focused) setDraft(value);
  }, [focused, value]);

  const apply = () => {
    const trimmed = draft.trim();
    if (trimmed !== value) {
      onCommitUrl(trimmed);
    }
  };

  return (
    <div className="flex items-center gap-1.5">
      <input
        type="url"
        aria-label="画像 URL（外部指定）"
        value={draft}
        placeholder="https://..."
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          apply();
        }}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing || e.keyCode === 229) return;
          if (e.key === 'Enter') {
            e.preventDefault();
            apply();
          }
        }}
        className="studio-input text-xs"
      />
      <button
        type="button"
        onClick={apply}
        className="px-2.5 py-1.5 rounded-lg border border-[#E5E5E2] bg-white hover:border-zinc-900 text-[11px] font-medium text-zinc-700 shrink-0"
      >
        適用
      </button>
    </div>
  );
};

const NumericInput: React.FC<{
  value: number | undefined;
  fallback?: number;
  min?: number;
  max?: number;
  placeholder?: string;
  allowUndefined?: boolean;
  onCommit: (num: number | undefined) => void;
}> = ({ value, fallback = 0, min, max, placeholder, allowUndefined = false, onCommit }) => {
  const [focused, setFocused] = useState(false);
  const [raw, setRaw] = useState(() => (value === undefined ? '' : String(value)));

  useEffect(() => {
    if (!focused) {
      setRaw(value === undefined ? '' : String(value));
    }
  }, [focused, value]);

  const clamp = (n: number) => {
    let res = n;
    if (typeof min === 'number') res = Math.max(min, res);
    if (typeof max === 'number') res = Math.min(max, res);
    return res;
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      value={raw}
      placeholder={placeholder}
      onFocus={() => setFocused(true)}
      onChange={(e) => {
        const txt = e.target.value;
        setRaw(txt);
        if (txt.trim() === '' && allowUndefined) {
          onCommit(undefined);
          return;
        }
        if (txt === '-' || txt.trim() === '') return;
        const n = Number(txt);
        if (!Number.isNaN(n)) {
          onCommit(clamp(n));
        }
      }}
      onBlur={() => {
        setFocused(false);
        if (raw.trim() === '' && allowUndefined) {
          onCommit(undefined);
          setRaw('');
          return;
        }
        const n = Number(raw);
        if (raw.trim() === '' || Number.isNaN(n)) {
          const fb = clamp(fallback);
          onCommit(fb);
          setRaw(String(fb));
        } else {
          const clamped = clamp(n);
          onCommit(clamped);
          setRaw(String(clamped));
        }
      }}
      className="studio-input text-xs"
    />
  );
};

export const RightPanel: React.FC<RightPanelProps> = ({
  open,
  isCompactScreen,
  activeTab,
  doc,
  selection,
  onToggleOpen,
  onSelectTab,
  onSelectTarget,
  onOpenPageBackground,
  onUpdateDocMeta,
  onUpdateSection,
  onUpdateElement,
  onNotify,
}) => {
  const [copied, setCopied] = useState(false);
  const [advancedStyleOpen, setAdvancedStyleOpen] = useState(false);
  const [sectionBgOpen, setSectionBgOpen] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const promptText = useMemo(() => generateDesignPrompt(doc), [doc]);

  const selectedSection =
    selection.type === 'section' || selection.type === 'element'
      ? doc.sections.find((s) => s.id === selection.sectionId) ?? null
      : null;

  const selectedElement =
    selection.type === 'element' && selectedSection
      ? selectedSection.elements.find((e) => e.id === selection.elementId) ?? null
      : null;

  const showElement = Boolean(selection.type === 'element' && selectedSection && selectedElement);
  const showSection = Boolean(!showElement && selectedSection);
  const showPage = !showElement && !showSection;

  const hasSectionCustomBg = Boolean(
    selectedSection &&
      (selectedSection.background.baseType !== 'transparent' ||
        selectedSection.background.pattern !== 'none' ||
        selectedSection.background.image !== null)
  );

  useEffect(() => {
    setSectionBgOpen(hasSectionCustomBg);
  }, [hasSectionCustomBg, selectedSection?.id]);

  useEffect(() => {
    setAdvancedStyleOpen(false);
  }, [selectedElement?.id]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
      onNotify('プロンプトをクリップボードにコピーしました');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('コピーに失敗しました。テキスト欄から直接コピーしてください');
    }
  };

  if (!open) {
    return (
      <div className="h-full bg-white border-l border-[#E5E5E2] p-2 flex flex-col items-center shrink-0 z-20">
        <button
          type="button"
          onClick={onToggleOpen}
          title="右パネルを開く"
          aria-label="右パネルを開く"
          className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-600 hover:bg-zinc-100"
        >
          <PanelRightOpen className="w-[18px] h-[18px]" />
        </button>
      </div>
    );
  }

  const renderElementPropsEditor = (sec: SectionBlock, el: CanvasElement) => {
    const p = el.props;
    const setProp = (key: string, val: any) => {
      onUpdateElement(sec.id, el.id, (prev) => ({
        ...prev,
        props: { ...prev.props, [key]: val },
      }));
    };

    switch (el.kind) {
      case 'web-eyebrow-heading':
        return (
          <div className="space-y-2.5">
            <div>
              <label className="studio-label">見出しの大きさ</label>
              <select
                value={p.level || 'h1'}
                onChange={(e) => setProp('level', e.target.value)}
                className="studio-input text-xs"
              >
                <option value="h1">大見出し (ヒーロー)</option>
                <option value="h2">中見出し (セクション)</option>
                <option value="h3">小見出し</option>
              </select>
            </div>
            <div>
              <label className="studio-label">上部の小見出し</label>
              <input
                type="text"
                value={p.eyebrow || ''}
                onChange={(e) => setProp('eyebrow', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">見出しタイトル</label>
              <textarea
                rows={2}
                value={p.heading || ''}
                onChange={(e) => setProp('heading', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">説明文</label>
              <textarea
                rows={3}
                value={p.subheading || ''}
                onChange={(e) => setProp('subheading', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
          </div>
        );

      case 'web-paragraph':
        return (
          <div>
            <label className="studio-label">本文テキスト</label>
            <textarea
              rows={5}
              value={p.text || ''}
              onChange={(e) => setProp('text', e.target.value)}
              className="studio-input text-xs"
            />
          </div>
        );

      case 'web-image':
        return (
          <div className="space-y-2.5">
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  const src = typeof reader.result === 'string' ? reader.result : '';
                  if (!src) return;
                  onUpdateElement(sec.id, el.id, (prev) => ({
                    ...prev,
                    props: {
                      ...prev.props,
                      src,
                      sourceName: file.name,
                      roleDescription: `アップロード画像（${file.name}）`,
                    },
                  }));
                };
                reader.readAsDataURL(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="w-full py-2 px-3 rounded-xl border border-dashed border-zinc-300 bg-[#F8F8F7] text-zinc-700 text-xs font-medium flex items-center justify-center gap-1.5 hover:border-zinc-500 hover:bg-zinc-100"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              画像を選ぶ（アップロード）
            </button>

            <div className="grid grid-cols-3 gap-1.5">
              {BUILTIN_ART_PRESETS.map((art) => (
                <button
                  key={art.id}
                  type="button"
                  onClick={() =>
                    onUpdateElement(sec.id, el.id, (prev) => ({
                      ...prev,
                      props: {
                        ...prev.props,
                        src: art.dataUrl,
                        sourceName: art.name,
                        roleDescription: art.roleDescription,
                      },
                    }))
                  }
                  className={`rounded-lg overflow-hidden border text-left ${
                    p.sourceName === art.name ? 'border-zinc-900 ring-1 ring-zinc-900' : 'border-[#E5E5E2] hover:border-zinc-400'
                  }`}
                >
                  <div
                    className="h-8 bg-cover bg-center"
                    style={{ backgroundImage: `url("${art.dataUrl}")` }}
                  />
                  <div className="px-1 py-0.5 text-[10px] truncate">{art.name}</div>
                </button>
              ))}
            </div>

            <div>
              <label className="studio-label">画像 URL（外部指定）</label>
              <ImageUrlInput
                value={p.src?.startsWith('data:') ? '' : p.src || ''}
                onCommitUrl={(url) =>
                  onUpdateElement(sec.id, el.id, (prev) => ({
                    ...prev,
                    props: {
                      ...prev.props,
                      src: url,
                      sourceName: url ? url.split('/').pop() || 'URL画像' : '',
                    },
                  }))
                }
              />
            </div>

            <div>
              <label className="studio-label">画像の説明メモ</label>
              <input
                type="text"
                value={p.roleDescription || ''}
                onChange={(e) => setProp('roleDescription', e.target.value)}
                className="studio-input text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="studio-label">縦横比</label>
                <select
                  value={p.aspect || '16/10'}
                  onChange={(e) => setProp('aspect', e.target.value)}
                  className="studio-input text-xs"
                >
                  <option value="16/9">16:9</option>
                  <option value="16/10">16:10</option>
                  <option value="4/3">4:3</option>
                  <option value="1/1">1:1</option>
                </select>
              </div>
              <div>
                <label className="studio-label">収まり方</label>
                <select
                  value={p.fit || 'cover'}
                  onChange={(e) => setProp('fit', e.target.value)}
                  className="studio-input text-xs"
                >
                  <option value="cover">枠いっぱいに表示</option>
                  <option value="contain">全体を表示</option>
                </select>
              </div>
            </div>

            <div>
              <label className="studio-label">キャプション</label>
              <input
                type="text"
                value={p.caption || ''}
                onChange={(e) => setProp('caption', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
          </div>
        );

      case 'web-bento-card':
        return (
          <div className="space-y-2.5">
            <IconPicker
              value={p.icon || 'layers'}
              onChange={(ic) => setProp('icon', ic)}
            />
            <div>
              <label className="studio-label">バッジ表記</label>
              <input
                type="text"
                value={p.badge || ''}
                onChange={(e) => setProp('badge', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">タイトル</label>
              <input
                type="text"
                value={p.title || ''}
                onChange={(e) => setProp('title', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">説明文</label>
              <textarea
                rows={3}
                value={p.body || ''}
                onChange={(e) => setProp('body', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">リンク文字</label>
              <input
                type="text"
                value={p.ctaText || ''}
                onChange={(e) => setProp('ctaText', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
          </div>
        );

      case 'web-stat-row': {
        const items = (p.items || []) as { value: string; label: string }[];
        const updateItem = (idx: number, field: 'value' | 'label', val: string) => {
          const next = items.map((it, i) => (i === idx ? { ...it, [field]: val } : it));
          setProp('items', next);
        };
        return (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="studio-label mb-0">実績データ一覧</span>
              <button
                type="button"
                onClick={() => setProp('items', [...items, { value: '100%', label: '新項目' }])}
                className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-blue-600 hover:text-blue-700"
              >
                <Plus className="w-3 h-3" />
                追加
              </button>
            </div>
            <div className="space-y-2">
              {items.map((it, idx) => (
                <div key={idx} className="p-2 rounded-lg border border-[#E5E5E2] bg-[#F8F8F7] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold text-zinc-500">項目 {idx + 1}</span>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setProp('items', items.filter((_, i) => i !== idx))}
                        className="text-zinc-400 hover:text-rose-600"
                        title="項目を削除"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      aria-label={`数字 ${idx + 1}`}
                      value={it.value}
                      placeholder="数字 (例: 99.9%)"
                      onChange={(e) => updateItem(idx, 'value', e.target.value)}
                      className="studio-input text-xs font-semibold"
                    />
                    <input
                      type="text"
                      aria-label={`ラベル ${idx + 1}`}
                      value={it.label}
                      placeholder="項目名"
                      onChange={(e) => updateItem(idx, 'label', e.target.value)}
                      className="studio-input text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'm3-card':
        return (
          <div className="space-y-2.5">
            <div>
              <label className="studio-label">カードの見た目</label>
              <select
                value={p.variant || 'tonal'}
                onChange={(e) => setProp('variant', e.target.value)}
                className="studio-input text-xs"
              >
                <option value="tonal">やわらか塗り</option>
                <option value="elevated">白カード＋影</option>
                <option value="outlined">枠線のみ</option>
              </select>
            </div>
            <div>
              <label className="studio-label">小見出し</label>
              <input
                type="text"
                value={p.eyebrow || ''}
                onChange={(e) => setProp('eyebrow', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">タイトル</label>
              <input
                type="text"
                value={p.title || ''}
                onChange={(e) => setProp('title', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">説明文</label>
              <textarea
                rows={3}
                value={p.body || ''}
                onChange={(e) => setProp('body', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">リンク文字</label>
              <input
                type="text"
                value={p.actionText || ''}
                onChange={(e) => setProp('actionText', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
          </div>
        );

      case 'm3-button':
        return (
          <div className="space-y-2.5">
            <div>
              <label className="studio-label">ボタン文字</label>
              <input
                type="text"
                value={p.text || ''}
                onChange={(e) => setProp('text', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">スタイル</label>
              <select
                value={p.variant || 'filled'}
                onChange={(e) => setProp('variant', e.target.value)}
                className="studio-input text-xs"
              >
                <option value="filled">塗りつぶし</option>
                <option value="tonal">やわらか塗り</option>
                <option value="outlined">枠線のみ</option>
                <option value="text">文字のみ</option>
              </select>
            </div>
            <IconPicker value={p.icon || ''} onChange={(ic) => setProp('icon', ic)} />
          </div>
        );

      case 'm3-button-group':
        return (
          <div className="space-y-2.5">
            <div>
              <label className="studio-label">主ボタンの文字</label>
              <input
                type="text"
                value={p.primaryText || ''}
                onChange={(e) => setProp('primaryText', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <IconPicker
              label="主ボタンのアイコン"
              value={p.primaryIcon || 'arrow_forward'}
              onChange={(ic) => setProp('primaryIcon', ic)}
            />
            <div>
              <label className="studio-label">副ボタンの文字</label>
              <input
                type="text"
                value={p.secondaryText || ''}
                onChange={(e) => setProp('secondaryText', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
          </div>
        );

      case 'm3-fab':
        return (
          <div className="space-y-2.5">
            <div>
              <label className="studio-label">ボタンの文字</label>
              <input
                type="text"
                value={p.label || ''}
                onChange={(e) => setProp('label', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(p.extended)}
                onChange={(e) => setProp('extended', e.target.checked)}
                className="accent-zinc-900"
              />
              ラベル付きの横長ボタンにする
            </label>
            <IconPicker value={p.icon || 'edit'} onChange={(ic) => setProp('icon', ic)} />
          </div>
        );

      case 'm3-top-app-bar':
        return (
          <div className="space-y-2.5">
            <div>
              <label className="studio-label">サービス・ブランド名</label>
              <input
                type="text"
                value={p.title || ''}
                onChange={(e) => setProp('title', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">メニュー項目（カンマ区切り）</label>
              <DelimitedListInput
                value={p.links || []}
                delimiter=","
                ariaLabel="メニュー項目（カンマ区切り）"
                onCommit={(next) => setProp('links', next)}
              />
            </div>
            <div>
              <label className="studio-label">右ボタンの文字</label>
              <input
                type="text"
                value={p.actionLabel || ''}
                onChange={(e) => setProp('actionLabel', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(p.showMenuIcon)}
                onChange={(e) => setProp('showMenuIcon', e.target.checked)}
                className="accent-zinc-900"
              />
              左端にメニューアイコンを表示
            </label>
          </div>
        );

      case 'm3-nav-bar': {
        const items = (p.items || []) as { icon: string; label: string; active: boolean }[];
        const updateNavItem = (idx: number, patch: Partial<{ icon: string; label: string; active: boolean }>) => {
          const next = items.map((it, i) => (i === idx ? { ...it, ...patch } : it));
          setProp('items', next);
        };
        const setActiveIdx = (idx: number) => {
          setProp(
            'items',
            items.map((it, i) => ({ ...it, active: i === idx }))
          );
        };
        return (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="studio-label mb-0">メニュー項目一覧</span>
              <button
                type="button"
                onClick={() =>
                  setProp('items', [...items, { icon: 'star', label: '新規', active: false }])
                }
                className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-blue-600 hover:text-blue-700"
              >
                <Plus className="w-3 h-3" />
                追加
              </button>
            </div>
            <div className="space-y-2">
              {items.map((it, idx) => (
                <div key={idx} className="p-2 rounded-lg border border-[#E5E5E2] bg-[#F8F8F7] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-700 cursor-pointer">
                      <input
                        type="radio"
                        name={`nav-active-${el.id}`}
                        checked={Boolean(it.active)}
                        onChange={() => setActiveIdx(idx)}
                        className="accent-zinc-900"
                      />
                      選択中
                    </label>
                    {items.length > 2 && (
                      <button
                        type="button"
                        onClick={() => setProp('items', items.filter((_, i) => i !== idx))}
                        className="text-zinc-400 hover:text-rose-600"
                        title="項目を削除"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={it.label}
                    onChange={(e) => updateNavItem(idx, { label: e.target.value })}
                    className="studio-input text-xs"
                    placeholder="メニュー名"
                  />
                  <IconPicker
                    label="アイコン"
                    value={it.icon}
                    onChange={(ic) => updateNavItem(idx, { icon: ic })}
                  />
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'm3-chip-group':
        return (
          <div className="space-y-2.5">
            <div>
              <label className="studio-label">チップ一覧（カンマ区切り）</label>
              <DelimitedListInput
                value={p.chips || []}
                delimiter=","
                ariaLabel="チップ一覧（カンマ区切り）"
                onCommit={(next) =>
                  onUpdateElement(sec.id, el.id, (prev) => ({
                    ...prev,
                    props: {
                      ...prev.props,
                      chips: next,
                      selectedIndex: Math.min(
                        prev.props.selectedIndex ?? 0,
                        Math.max(0, next.length - 1)
                      ),
                    },
                  }))
                }
              />
            </div>
            <div>
              <label className="studio-label">選択中の番号 (0始まり)</label>
              <NumericInput
                value={p.selectedIndex ?? 0}
                fallback={0}
                min={0}
                max={Math.max(0, (p.chips?.length ?? 1) - 1)}
                onCommit={(num) => setProp('selectedIndex', num ?? 0)}
              />
            </div>
          </div>
        );

      case 'm3-search-bar':
        return (
          <div>
            <label className="studio-label">検索窓の案内文</label>
            <input
              type="text"
              value={p.placeholder || ''}
              onChange={(e) => setProp('placeholder', e.target.value)}
              className="studio-input text-xs"
            />
          </div>
        );

      case 'm3-tabs': {
        const tabs = (p.tabs || []) as string[];
        return (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="studio-label mb-0">タブ項目</span>
              <button
                type="button"
                onClick={() => setProp('tabs', [...tabs, `タブ ${tabs.length + 1}`])}
                className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-blue-600 hover:text-blue-700"
              >
                <Plus className="w-3 h-3" />
                追加
              </button>
            </div>
            <div className="space-y-1.5">
              {tabs.map((tab, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <input
                    type="radio"
                    name={`tabs-active-${el.id}`}
                    checked={(p.activeIndex ?? 0) === idx}
                    onChange={() => setProp('activeIndex', idx)}
                    title="選択中タブにする"
                    className="accent-zinc-900 shrink-0"
                  />
                  <input
                    type="text"
                    value={tab}
                    onChange={(e) => {
                      const next = tabs.map((t, i) => (i === idx ? e.target.value : t));
                      setProp('tabs', next);
                    }}
                    className="studio-input text-xs"
                  />
                  {tabs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = tabs.filter((_, i) => i !== idx);
                        onUpdateElement(sec.id, el.id, (prev) => ({
                          ...prev,
                          props: {
                            ...prev.props,
                            tabs: next,
                            activeIndex: Math.min(prev.props.activeIndex ?? 0, Math.max(0, next.length - 1)),
                          },
                        }));
                      }}
                      className="p-1 text-zinc-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'm3-list': {
        const items = (p.items || []) as { icon: string; title: string; subtitle: string }[];
        const updateRow = (idx: number, patch: Partial<{ icon: string; title: string; subtitle: string }>) => {
          setProp(
            'items',
            items.map((it, i) => (i === idx ? { ...it, ...patch } : it))
          );
        };
        return (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="studio-label mb-0">リスト項目</span>
              <button
                type="button"
                onClick={() =>
                  setProp('items', [
                    ...items,
                    { icon: 'star', title: '新しい項目', subtitle: '補足説明テキスト' },
                  ])
                }
                className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-blue-600 hover:text-blue-700"
              >
                <Plus className="w-3 h-3" />
                行を追加
              </button>
            </div>
            <div className="space-y-2">
              {items.map((it, idx) => (
                <div key={idx} className="p-2 rounded-lg border border-[#E5E5E2] bg-[#F8F8F7] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-zinc-500">行 {idx + 1}</span>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setProp('items', items.filter((_, i) => i !== idx))}
                        className="text-zinc-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={it.title}
                    onChange={(e) => updateRow(idx, { title: e.target.value })}
                    placeholder="タイトル"
                    className="studio-input text-xs"
                  />
                  <input
                    type="text"
                    value={it.subtitle}
                    onChange={(e) => updateRow(idx, { subtitle: e.target.value })}
                    placeholder="サブテキスト"
                    className="studio-input text-xs"
                  />
                  <IconPicker
                    label="行アイコン"
                    value={it.icon}
                    onChange={(ic) => updateRow(idx, { icon: ic })}
                  />
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'm3-snackbar':
        return (
          <div className="space-y-2.5">
            <div>
              <label className="studio-label">お知らせメッセージ</label>
              <input
                type="text"
                value={p.message || ''}
                onChange={(e) => setProp('message', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">操作ボタンの文字</label>
              <input
                type="text"
                value={p.actionLabel || ''}
                onChange={(e) => setProp('actionLabel', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
          </div>
        );

      case 'm3-input':
        return (
          <div className="space-y-2.5">
            <div>
              <label className="studio-label">入力欄のラベル</label>
              <input
                type="text"
                value={p.label || ''}
                onChange={(e) => setProp('label', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">入力例テキスト</label>
              <input
                type="text"
                value={p.placeholder || ''}
                onChange={(e) => setProp('placeholder', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">補足メッセージ</label>
              <input
                type="text"
                value={p.helper || ''}
                onChange={(e) => setProp('helper', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
          </div>
        );

      case 'm3-switch':
        return (
          <div className="space-y-2.5">
            <div>
              <label className="studio-label">項目名</label>
              <input
                type="text"
                value={p.title || ''}
                onChange={(e) => setProp('title', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">説明文</label>
              <input
                type="text"
                value={p.subtitle || ''}
                onChange={(e) => setProp('subtitle', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(p.checked)}
                onChange={(e) => setProp('checked', e.target.checked)}
                className="accent-zinc-900"
              />
              初期状態を ON にする
            </label>
          </div>
        );

      case 'm3-slider':
        return (
          <div className="space-y-2.5">
            <div>
              <label className="studio-label">ラベル</label>
              <input
                type="text"
                value={p.label || ''}
                onChange={(e) => setProp('label', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-zinc-600 mb-1">
                <span>初期値</span>
                <span>{Math.max(0, Math.min(100, Number(p.value) || 0))}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.max(0, Math.min(100, Number(p.value) || 0))}
                onChange={(e) => setProp('value', Number(e.target.value))}
                className="w-full accent-zinc-900"
              />
            </div>
          </div>
        );

      case 'm3-progress':
        return (
          <div className="space-y-2.5">
            <div>
              <label className="studio-label">進捗ラベル</label>
              <input
                type="text"
                value={p.label || ''}
                onChange={(e) => setProp('label', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-zinc-600 mb-1">
                <span>進捗率</span>
                <span>{Math.max(0, Math.min(100, Number(p.value) || 0))}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.max(0, Math.min(100, Number(p.value) || 0))}
                onChange={(e) => setProp('value', Number(e.target.value))}
                className="w-full accent-zinc-900"
              />
            </div>
          </div>
        );

      case 'web-pricing-card':
        return (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="studio-label">プラン名</label>
                <input
                  type="text"
                  value={p.plan || ''}
                  onChange={(e) => setProp('plan', e.target.value)}
                  className="studio-input text-xs"
                />
              </div>
              <div>
                <label className="studio-label">価格</label>
                <input
                  type="text"
                  value={p.price || ''}
                  onChange={(e) => setProp('price', e.target.value)}
                  className="studio-input text-xs"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="studio-label">単位</label>
                <input
                  type="text"
                  value={p.unit || ''}
                  onChange={(e) => setProp('unit', e.target.value)}
                  className="studio-input text-xs"
                />
              </div>
              <div>
                <label className="studio-label">ボタン文字</label>
                <input
                  type="text"
                  value={p.ctaLabel || ''}
                  onChange={(e) => setProp('ctaLabel', e.target.value)}
                  className="studio-input text-xs"
                />
              </div>
            </div>
            <div>
              <label className="studio-label">説明文</label>
              <input
                type="text"
                value={p.description || ''}
                onChange={(e) => setProp('description', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">含まれる内容（1行に1つ）</label>
              <DelimitedListInput
                value={p.features || []}
                delimiter={'\n'}
                multiline
                rows={3}
                ariaLabel="含まれる内容（1行に1つ）"
                onCommit={(next) => setProp('features', next)}
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(p.featured)}
                onChange={(e) => setProp('featured', e.target.checked)}
                className="accent-zinc-900"
              />
              おすすめプランとして強調する
            </label>
          </div>
        );

      case 'web-quote':
        return (
          <div className="space-y-2.5">
            <div>
              <label className="studio-label">利用者のコメント</label>
              <textarea
                rows={3}
                value={p.quote || ''}
                onChange={(e) => setProp('quote', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="studio-label">お名前</label>
                <input
                  type="text"
                  value={p.author || ''}
                  onChange={(e) => setProp('author', e.target.value)}
                  className="studio-input text-xs"
                />
              </div>
              <div>
                <label className="studio-label">肩書き・所属</label>
                <input
                  type="text"
                  value={p.role || ''}
                  onChange={(e) => setProp('role', e.target.value)}
                  className="studio-input text-xs"
                />
              </div>
            </div>
          </div>
        );

      case 'web-faq':
        return (
          <div className="space-y-2.5">
            <div>
              <label className="studio-label">質問</label>
              <input
                type="text"
                value={p.question || ''}
                onChange={(e) => setProp('question', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">回答</label>
              <textarea
                rows={3}
                value={p.answer || ''}
                onChange={(e) => setProp('answer', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(p.open)}
                onChange={(e) => setProp('open', e.target.checked)}
                className="accent-zinc-900"
              />
              最初から回答を開いておく
            </label>
          </div>
        );

      case 'web-footer':
        return (
          <div className="space-y-2.5">
            <div>
              <label className="studio-label">ブランド名</label>
              <input
                type="text"
                value={p.brand || ''}
                onChange={(e) => setProp('brand', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">キャッチフレーズ</label>
              <input
                type="text"
                value={p.tagline || ''}
                onChange={(e) => setProp('tagline', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">リンク項目（カンマ区切り）</label>
              <DelimitedListInput
                value={p.links || []}
                delimiter=","
                ariaLabel="リンク項目（カンマ区切り）"
                onCommit={(next) => setProp('links', next)}
              />
            </div>
            <div>
              <label className="studio-label">著作権表記</label>
              <input
                type="text"
                value={p.copyright || ''}
                onChange={(e) => setProp('copyright', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
          </div>
        );

      case 'web-spacer':
        return (
          <div className="space-y-2.5">
            <div>
              <div className="flex justify-between text-[11px] text-zinc-600 mb-1">
                <span>高さの余白</span>
                <span>{p.height || 24}px</span>
              </div>
              <input
                type="range"
                min={8}
                max={96}
                value={p.height || 24}
                onChange={(e) => setProp('height', Number(e.target.value))}
                className="w-full accent-zinc-900"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(p.showLine)}
                onChange={(e) => setProp('showLine', e.target.checked)}
                className="accent-zinc-900"
              />
              中央に細い区切り線を入れる
            </label>
          </div>
        );
    }
  };

  const renderElementStyleEditor = (sec: SectionBlock, el: CanvasElement) => {
    const st = el.style;
    const setStyle = (partial: Partial<ElementStyleOverride>) => {
      onUpdateElement(sec.id, el.id, (prev) => ({
        ...prev,
        style: { ...prev.style, ...partial },
      }));
    };

    return (
      <div className="space-y-3 pt-3 border-t border-[#E5E5E2]">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="studio-label">横幅（列数）</label>
            <select
              value={st.colSpan ?? 1}
              onChange={(e) => setStyle({ colSpan: Number(e.target.value) as 1 | 2 | 3 | 4 })}
              className="studio-input text-xs"
            >
              <option value={1}>1 列分</option>
              <option value={2}>2 列分</option>
              <option value={3}>3 列分</option>
              <option value={4}>4 列分 (最大幅)</option>
            </select>
          </div>
          <div>
            <label className="studio-label">文字の揃え</label>
            <select
              value={st.textAlign || 'left'}
              onChange={(e) =>
                setStyle({ textAlign: e.target.value as ElementStyleOverride['textAlign'] })
              }
              className="studio-input text-xs"
            >
              <option value="left">左揃え</option>
              <option value="center">中央揃え</option>
              <option value="right">右揃え</option>
            </select>
          </div>
        </div>

        {/* 高度な位置・見た目調整（デフォルト折りたたみ） */}
        <div className="rounded-lg border border-[#E5E5E2] bg-[#F8F8F7] overflow-hidden">
          <button
            type="button"
            onClick={() => setAdvancedStyleOpen((v) => !v)}
            className="w-full px-3 py-2 flex items-center justify-between text-xs font-semibold text-zinc-700 hover:bg-zinc-100/80"
          >
            <span className="flex items-center gap-1.5">
              {advancedStyleOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              見た目・位置の微調整
            </span>
            <span className="text-[10px] font-normal text-zinc-400">任意</span>
          </button>

          {advancedStyleOpen && (
            <div className="p-3 pt-2 border-t border-[#E5E5E2] space-y-3 bg-white">
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateElement(sec.id, el.id, (prev) => ({
                      ...prev,
                      style: {},
                    }))
                  }
                  className="text-[11px] text-zinc-500 hover:text-rose-600"
                >
                  調整をリセット
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="studio-label">個別背景色</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={safeColorHex(st.bgColor || '', '#FFFFFF')}
                      onChange={(e) => setStyle({ bgColor: e.target.value })}
                      className="w-7 h-7 rounded border border-[#E5E5E2] cursor-pointer shrink-0"
                    />
                    <button
                      type="button"
                      onClick={() => setStyle({ bgColor: undefined })}
                      className="text-[10px] text-zinc-500 hover:text-zinc-900"
                    >
                      自動
                    </button>
                  </div>
                </div>
                <div>
                  <label className="studio-label">文字色</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={safeColorHex(st.textColor || '', doc.theme.colors.text)}
                      onChange={(e) => setStyle({ textColor: e.target.value })}
                      className="w-7 h-7 rounded border border-[#E5E5E2] cursor-pointer shrink-0"
                    />
                    <button
                      type="button"
                      onClick={() => setStyle({ textColor: undefined })}
                      className="text-[10px] text-zinc-500 hover:text-zinc-900"
                    >
                      自動
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="studio-label">角の丸み (px)</label>
                  <NumericInput
                    value={st.radius}
                    min={0}
                    max={64}
                    placeholder="自動"
                    allowUndefined
                    onCommit={(num) => setStyle({ radius: num })}
                  />
                </div>
                <div>
                  <label className="studio-label">すりガラス</label>
                  <NumericInput
                    value={st.backdropBlur ?? 0}
                    fallback={0}
                    min={0}
                    max={32}
                    onCommit={(num) => setStyle({ backdropBlur: num ?? 0 })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="studio-label">横ズレ</label>
                  <NumericInput
                    value={st.offsetX ?? 0}
                    fallback={0}
                    min={-120}
                    max={120}
                    onCommit={(num) => setStyle({ offsetX: num ?? 0 })}
                  />
                </div>
                <div>
                  <label className="studio-label">縦ズレ</label>
                  <NumericInput
                    value={st.offsetY ?? 0}
                    fallback={0}
                    min={-120}
                    max={120}
                    onCommit={(num) => setStyle({ offsetY: num ?? 0 })}
                  />
                </div>
                <div>
                  <label className="studio-label">傾き (°)</label>
                  <NumericInput
                    value={st.rotation ?? 0}
                    fallback={0}
                    min={-25}
                    max={25}
                    onCommit={(num) => setStyle({ rotation: num ?? 0 })}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <aside
      className={`w-[316px] max-w-[calc(100vw-52px)] h-full bg-white border-l border-[#E5E5E2] flex flex-col shrink-0 ${
        isCompactScreen ? 'fixed inset-y-0 right-0 z-40 shadow-2xl' : 'z-20'
      }`}
    >
      {/* 上部タブ */}
      <div className="px-3 py-2.5 border-b border-[#E5E5E2] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 bg-[#F3F3F1] p-1 rounded-xl flex-1">
          <button
            type="button"
            onClick={() => onSelectTab('edit')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'edit' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            編集
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('prompt')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'prompt' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600'
            }`}
          >
            <FileCode2 className="w-3.5 h-3.5" />
            プロンプト
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleOpen}
          title="右パネルを閉じる"
          aria-label="右パネルを閉じる"
          className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100"
        >
          <PanelRightClose className="w-4 h-4" />
        </button>
      </div>

      {/* パネル本体 */}
      {activeTab === 'prompt' ? (
        <div className="flex-1 flex flex-col overflow-hidden p-3.5 gap-3">
          <p className="text-[11px] text-zinc-500 leading-relaxed">
            このままコピーして、お使いの AI や開発ツールに貼り付けると画面を実装できます。
          </p>

          <div className="flex items-center justify-between gap-2 bg-[#F8F8F7] border border-[#E5E5E2] rounded-xl p-2.5">
            <label className="flex items-center gap-2 text-xs font-medium text-zinc-800 cursor-pointer">
              <input
                type="checkbox"
                checked={doc.includeMultiPageRule}
                onChange={(e) => onUpdateDocMeta({ includeMultiPageRule: e.target.checked })}
                className="accent-zinc-900"
              />
              他ページにも同じデザインを引き継ぐ
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 py-2 px-3 rounded-xl bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors inline-flex items-center justify-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'コピーしました' : 'プロンプトをコピー'}
            </button>
            <button
              type="button"
              title="Markdown ファイルとして保存"
              onClick={() => exportPromptMarkdown(doc.title, promptText)}
              className="py-2 px-3 rounded-xl border border-[#E5E5E2] text-zinc-700 text-xs font-medium hover:bg-zinc-50 inline-flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              .md
            </button>
          </div>

          <textarea
            readOnly
            value={promptText}
            className="flex-1 w-full rounded-xl border border-[#E5E5E2] bg-[#F8F8F7] p-3 text-xs font-mono leading-relaxed text-zinc-800 resize-none focus:outline-none"
          />
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
          {showPage && (
            <div className="space-y-4">
              <div className="text-xs font-bold text-zinc-900 border-b border-[#E5E5E2] pb-2">
                ページの基本情報
              </div>

              <div>
                <label className="studio-label">ページタイトル</label>
                <input
                  type="text"
                  value={doc.title}
                  onChange={(e) => onUpdateDocMeta({ title: e.target.value })}
                  className="studio-input text-xs"
                />
              </div>

              <div>
                <label className="studio-label">サイトの目的・雰囲気</label>
                <textarea
                  rows={3}
                  value={doc.siteConcept}
                  onChange={(e) => onUpdateDocMeta({ siteConcept: e.target.value })}
                  className="studio-input text-xs"
                />
              </div>

              <div>
                <label className="studio-label">補足メモ・守りたいルール</label>
                <textarea
                  rows={3}
                  value={doc.customNotes}
                  onChange={(e) => onUpdateDocMeta({ customNotes: e.target.value })}
                  placeholder="例：余白を広く保つ、色数を増やしすぎない..."
                  className="studio-input text-xs"
                />
              </div>

              <div className="pt-2 border-t border-[#E5E5E2] space-y-2.5">
                <button
                  type="button"
                  onClick={onOpenPageBackground}
                  className="w-full py-2.5 px-3 rounded-xl border border-[#E5E5E2] bg-[#F8F8F7] hover:border-zinc-900 text-xs font-semibold text-zinc-800 flex items-center justify-center gap-2 transition-colors"
                >
                  <Palette className="w-3.5 h-3.5" />
                  ページ背景・模様・配色を編集
                </button>

                <div className="rounded-xl bg-[#F8F8F7] border border-[#E5E5E2] p-3 space-y-1.5 text-[11px] text-zinc-600 leading-relaxed">
                  <div className="font-semibold text-zinc-800">使い方のヒント</div>
                  <p>・文字をダブルクリックするとその場で直接書き換えられます。</p>
                  <p>・セクションやパーツをクリックするとここで細かく調整できます。</p>
                  <p>・左パネルから部品をドラッグして好きな場所へ追加できます。</p>
                </div>
              </div>
            </div>
          )}

          {showSection && selectedSection && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#E5E5E2] pb-2">
                <span className="text-xs font-bold text-zinc-900 truncate">
                  セクション: {selectedSection.name}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectTarget({ type: 'page' })}
                  className="text-[11px] text-blue-600 hover:underline shrink-0"
                >
                  ページ全体へ
                </button>
              </div>

              <div>
                <label className="studio-label">セクション名</label>
                <input
                  type="text"
                  value={selectedSection.name}
                  onChange={(e) =>
                    onUpdateSection(selectedSection.id, (s) => ({ ...s, name: e.target.value }))
                  }
                  className="studio-input text-xs"
                />
              </div>

              <div>
                <label className="studio-label">このブロックの役割メモ</label>
                <input
                  type="text"
                  value={selectedSection.roleNote}
                  onChange={(e) =>
                    onUpdateSection(selectedSection.id, (s) => ({ ...s, roleNote: e.target.value }))
                  }
                  className="studio-input text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="studio-label">並べ方</label>
                  <select
                    value={selectedSection.layout}
                    onChange={(e) =>
                      onUpdateSection(selectedSection.id, (s) => ({
                        ...s,
                        layout: e.target.value as SectionLayout,
                      }))
                    }
                    className="studio-input text-xs"
                  >
                    <option value="stack">縦積み 1列</option>
                    <option value="split-left">左右2分割（左文章）</option>
                    <option value="split-right">左右2分割（右文章）</option>
                    <option value="grid-2">2列グリッド</option>
                    <option value="grid-3">3列グリッド</option>
                    <option value="grid-4">4列グリッド</option>
                    <option value="bento">特徴グリッド</option>
                    <option value="mobile-frame">スマホ画面枠</option>
                  </select>
                </div>
                <div>
                  <label className="studio-label">枠の見た目</label>
                  <select
                    value={selectedSection.surfaceStyle}
                    onChange={(e) =>
                      onUpdateSection(selectedSection.id, (s) => ({
                        ...s,
                        surfaceStyle: e.target.value as SectionBlock['surfaceStyle'],
                      }))
                    }
                    className="studio-input text-xs"
                  >
                    <option value="transparent">背景を透かす</option>
                    <option value="card">白いカード</option>
                    <option value="glass">すりガラス</option>
                    <option value="tonal">やわらか塗り</option>
                    <option value="bordered">枠線あり</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="studio-label">横幅</label>
                  <select
                    value={selectedSection.contentWidth}
                    onChange={(e) =>
                      onUpdateSection(selectedSection.id, (s) => ({
                        ...s,
                        contentWidth: e.target.value as SectionBlock['contentWidth'],
                      }))
                    }
                    className="studio-input text-xs"
                  >
                    <option value="narrow">コンパクト</option>
                    <option value="medium">標準</option>
                    <option value="wide">広め</option>
                    <option value="full">画面いっぱい</option>
                  </select>
                </div>
                <div>
                  <label className="studio-label">角の丸み (px)</label>
                  <input
                    type="number"
                    min={0}
                    max={48}
                    value={selectedSection.cardRadius}
                    onChange={(e) =>
                      onUpdateSection(selectedSection.id, (s) => ({
                        ...s,
                        cardRadius: Number(e.target.value),
                      }))
                    }
                    className="studio-input text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="studio-label">上下余白</label>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    value={selectedSection.paddingY}
                    onChange={(e) =>
                      onUpdateSection(selectedSection.id, (s) => ({
                        ...s,
                        paddingY: Number(e.target.value),
                      }))
                    }
                    className="studio-input text-xs"
                  />
                </div>
                <div>
                  <label className="studio-label">左右余白</label>
                  <input
                    type="number"
                    min={0}
                    max={80}
                    value={selectedSection.paddingX}
                    onChange={(e) =>
                      onUpdateSection(selectedSection.id, (s) => ({
                        ...s,
                        paddingX: Number(e.target.value),
                      }))
                    }
                    className="studio-input text-xs"
                  />
                </div>
                <div>
                  <label className="studio-label">間隔</label>
                  <input
                    type="number"
                    min={4}
                    max={48}
                    value={selectedSection.gap}
                    onChange={(e) =>
                      onUpdateSection(selectedSection.id, (s) => ({
                        ...s,
                        gap: Number(e.target.value),
                      }))
                    }
                    className="studio-input text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="studio-label">上端の形</label>
                  <select
                    value={selectedSection.dividerTop}
                    onChange={(e) =>
                      onUpdateSection(selectedSection.id, (s) => ({
                        ...s,
                        dividerTop: e.target.value as DividerKind,
                      }))
                    }
                    className="studio-input text-xs"
                  >
                    <option value="none">まっすぐ</option>
                    <option value="wave">ウェーブ</option>
                    <option value="diagonal">斜め</option>
                    <option value="curve">ゆるいカーブ</option>
                  </select>
                </div>
                <div>
                  <label className="studio-label">下端の形</label>
                  <select
                    value={selectedSection.dividerBottom}
                    onChange={(e) =>
                      onUpdateSection(selectedSection.id, (s) => ({
                        ...s,
                        dividerBottom: e.target.value as DividerKind,
                      }))
                    }
                    className="studio-input text-xs"
                  >
                    <option value="none">まっすぐ</option>
                    <option value="wave">ウェーブ</option>
                    <option value="diagonal">斜め</option>
                    <option value="curve">ゆるいカーブ</option>
                  </select>
                </div>
              </div>

              {/* セクション個別背景アコーディオン */}
              <div className="rounded-xl border border-[#E5E5E2] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setSectionBgOpen((v) => !v)}
                  className="w-full px-3 py-2.5 bg-[#F8F8F7] flex items-center justify-between text-xs font-bold text-zinc-800 hover:bg-zinc-100"
                >
                  <span className="flex items-center gap-1.5">
                    {sectionBgOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                    このセクションだけの背景
                  </span>
                  {hasSectionCustomBg && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-zinc-900 text-white">
                      設定中
                    </span>
                  )}
                </button>
                {sectionBgOpen && (
                  <div className="p-3 border-t border-[#E5E5E2]">
                    <BackgroundEditor
                      value={selectedSection.background}
                      allowTransparent={true}
                      onChange={(nextBg) =>
                        onUpdateSection(selectedSection.id, (s) => ({ ...s, background: nextBg }))
                      }
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {showElement && selectedSection && selectedElement && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#E5E5E2] pb-2">
                <button
                  type="button"
                  onClick={() =>
                    onSelectTarget({ type: 'section', sectionId: selectedSection.id })
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline truncate"
                >
                  <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{selectedSection.name}</span>
                </button>
                <span className="text-xs font-bold text-zinc-900 shrink-0">{selectedElement.label}</span>
              </div>

              {renderElementPropsEditor(selectedSection, selectedElement)}
              {renderElementStyleEditor(selectedSection, selectedElement)}
            </div>
          )}
        </div>
      )}
    </aside>
  );
};
