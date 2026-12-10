import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  Copy,
  Download,
  ImagePlus,
  PanelRightClose,
  PanelRightOpen,
  Sliders,
  Sparkles,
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

interface RightPanelProps {
  open: boolean;
  activeTab: 'edit' | 'prompt';
  doc: ProjectDocument;
  selection: SelectionTarget;
  onToggleOpen: () => void;
  onSelectTab: (tab: 'edit' | 'prompt') => void;
  onSelectTarget: (target: SelectionTarget) => void;
  onUpdateDocMeta: (partial: Partial<ProjectDocument>) => void;
  onUpdateSection: (sectionId: string, updater: (sec: SectionBlock) => SectionBlock) => void;
  onUpdateElement: (
    sectionId: string,
    elementId: string,
    updater: (el: CanvasElement) => CanvasElement
  ) => void;
}

export const RightPanel: React.FC<RightPanelProps> = ({
  open,
  activeTab,
  doc,
  selection,
  onToggleOpen,
  onSelectTab,
  onSelectTarget,
  onUpdateDocMeta,
  onUpdateSection,
  onUpdateElement,
}) => {
  const [copied, setCopied] = useState(false);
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

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // fallback
    }
  };

  if (!open) {
    return (
      <div className="h-full bg-white border-l border-slate-200 p-2 flex flex-col items-center shrink-0 z-20">
        <button
          type="button"
          onClick={onToggleOpen}
          title="右パネルを開く"
          className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-100"
        >
          <PanelRightOpen className="w-5 h-5" />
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
              <label className="studio-label">見出しレベル</label>
              <select
                value={p.level || 'h1'}
                onChange={(e) => setProp('level', e.target.value)}
                className="studio-input text-xs"
              >
                <option value="h1">H1（メインヒーロー）</option>
                <option value="h2">H2（セクション見出し）</option>
                <option value="h3">H3（小見出し）</option>
              </select>
            </div>
            <div>
              <label className="studio-label">上部ラベル (Eyebrow)</label>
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
              <label className="studio-label">リード文</label>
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
              rows={4}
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
              className="w-full py-2 px-3 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/50 text-indigo-700 text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-indigo-50"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              画像をアップロード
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
                  className="rounded-lg overflow-hidden border border-slate-200 hover:border-indigo-400 text-left"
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
              <input
                type="url"
                value={p.src?.startsWith('data:') ? '' : p.src || ''}
                placeholder="https://..."
                onChange={(e) => {
                  const url = e.target.value.trim();
                  if (url) {
                    setProp('src', url);
                    setProp('sourceName', url.split('/').pop() || 'URL画像');
                  }
                }}
                className="studio-input text-xs"
              />
            </div>

            <div>
              <label className="studio-label">構図・役割説明（プロンプト出力用）</label>
              <input
                type="text"
                value={p.roleDescription || ''}
                onChange={(e) => setProp('roleDescription', e.target.value)}
                className="studio-input text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="studio-label">比率</label>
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
                <label className="studio-label">フィット</label>
                <select
                  value={p.fit || 'cover'}
                  onChange={(e) => setProp('fit', e.target.value)}
                  className="studio-input text-xs"
                >
                  <option value="cover">cover</option>
                  <option value="contain">contain</option>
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
      case 'm3-card':
        return (
          <div className="space-y-2.5">
            {el.kind === 'm3-card' ? (
              <div>
                <label className="studio-label">カード種類</label>
                <select
                  value={p.variant || 'tonal'}
                  onChange={(e) => setProp('variant', e.target.value)}
                  className="studio-input text-xs"
                >
                  <option value="tonal">Tonal（塗り）</option>
                  <option value="elevated">Elevated（浮き）</option>
                  <option value="outlined">Outlined（枠線）</option>
                </select>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="studio-label">アイコン名</label>
                  <input
                    type="text"
                    value={p.icon || ''}
                    onChange={(e) => setProp('icon', e.target.value)}
                    className="studio-input text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="studio-label">バッジ</label>
                  <input
                    type="text"
                    value={p.badge || ''}
                    onChange={(e) => setProp('badge', e.target.value)}
                    className="studio-input text-xs"
                  />
                </div>
              </div>
            )}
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
              <label className="studio-label">本文</label>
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
                value={(el.kind === 'm3-card' ? p.actionText : p.ctaText) || ''}
                onChange={(e) =>
                  setProp(el.kind === 'm3-card' ? 'actionText' : 'ctaText', e.target.value)
                }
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
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="studio-label">種類</label>
                <select
                  value={p.variant || 'filled'}
                  onChange={(e) => setProp('variant', e.target.value)}
                  className="studio-input text-xs"
                >
                  <option value="filled">Filled</option>
                  <option value="tonal">Tonal</option>
                  <option value="outlined">Outlined</option>
                  <option value="text">Text</option>
                </select>
              </div>
              <div>
                <label className="studio-label">アイコン</label>
                <input
                  type="text"
                  value={p.icon || ''}
                  onChange={(e) => setProp('icon', e.target.value)}
                  className="studio-input text-xs font-mono"
                />
              </div>
            </div>
          </div>
        );

      case 'm3-button-group':
        return (
          <div className="space-y-2.5">
            <div>
              <label className="studio-label">主ボタン文言</label>
              <input
                type="text"
                value={p.primaryText || ''}
                onChange={(e) => setProp('primaryText', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">副ボタン文言</label>
              <input
                type="text"
                value={p.secondaryText || ''}
                onChange={(e) => setProp('secondaryText', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
          </div>
        );

      case 'm3-top-app-bar':
        return (
          <div className="space-y-2.5">
            <div>
              <label className="studio-label">ブランド名</label>
              <input
                type="text"
                value={p.title || ''}
                onChange={(e) => setProp('title', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">ナビリンク（カンマ区切り）</label>
              <input
                type="text"
                value={(p.links || []).join(', ')}
                onChange={(e) =>
                  setProp(
                    'links',
                    e.target.value
                      .split(',')
                      .map((v) => v.trim())
                      .filter(Boolean)
                  )
                }
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">右アクション文言</label>
              <input
                type="text"
                value={p.actionLabel || ''}
                onChange={(e) => setProp('actionLabel', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
          </div>
        );

      case 'm3-chip-group':
        return (
          <div className="space-y-2.5">
            <div>
              <label className="studio-label">チップ一覧（カンマ区切り）</label>
              <input
                type="text"
                value={(p.chips || []).join(', ')}
                onChange={(e) =>
                  setProp(
                    'chips',
                    e.target.value
                      .split(',')
                      .map((v) => v.trim())
                      .filter(Boolean)
                  )
                }
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">選択中インデックス</label>
              <input
                type="number"
                min={0}
                value={p.selectedIndex ?? 0}
                onChange={(e) => setProp('selectedIndex', Number(e.target.value))}
                className="studio-input text-xs"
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
            <div>
              <label className="studio-label">説明</label>
              <input
                type="text"
                value={p.description || ''}
                onChange={(e) => setProp('description', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">機能項目（改行区切り）</label>
              <textarea
                rows={3}
                value={(p.features || []).join('\n')}
                onChange={(e) =>
                  setProp(
                    'features',
                    e.target.value
                      .split('\n')
                      .map((v) => v.trim())
                      .filter(Boolean)
                  )
                }
                className="studio-input text-xs"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(p.featured)}
                onChange={(e) => setProp('featured', e.target.checked)}
                className="rounded accent-indigo-600"
              />
              おすすめプランとして強調する
            </label>
          </div>
        );

      case 'web-quote':
        return (
          <div className="space-y-2.5">
            <div>
              <label className="studio-label">引用文</label>
              <textarea
                rows={3}
                value={p.quote || ''}
                onChange={(e) => setProp('quote', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="studio-label">発言者</label>
                <input
                  type="text"
                  value={p.author || ''}
                  onChange={(e) => setProp('author', e.target.value)}
                  className="studio-input text-xs"
                />
              </div>
              <div>
                <label className="studio-label">肩書き</label>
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
              <label className="studio-label">質問 (Q)</label>
              <input
                type="text"
                value={p.question || ''}
                onChange={(e) => setProp('question', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">回答 (A)</label>
              <textarea
                rows={3}
                value={p.answer || ''}
                onChange={(e) => setProp('answer', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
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
              <label className="studio-label">タグライン</label>
              <input
                type="text"
                value={p.tagline || ''}
                onChange={(e) => setProp('tagline', e.target.value)}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="studio-label">リンク一覧（カンマ区切り）</label>
              <input
                type="text"
                value={(p.links || []).join(', ')}
                onChange={(e) =>
                  setProp(
                    'links',
                    e.target.value
                      .split(',')
                      .map((v) => v.trim())
                      .filter(Boolean)
                  )
                }
                className="studio-input text-xs"
              />
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-2">
            {Object.entries(p).map(([key, val]) => {
              if (typeof val !== 'string' && typeof val !== 'number' && typeof val !== 'boolean') {
                return null;
              }
              if (typeof val === 'boolean') {
                return (
                  <label key={key} className="flex items-center gap-2 text-xs text-slate-700">
                    <input
                      type="checkbox"
                      checked={val}
                      onChange={(e) => setProp(key, e.target.checked)}
                      className="accent-indigo-600"
                    />
                    {key}
                  </label>
                );
              }
              return (
                <div key={key}>
                  <label className="studio-label">{key}</label>
                  <input
                    type={typeof val === 'number' ? 'number' : 'text'}
                    value={val}
                    onChange={(e) =>
                      setProp(key, typeof val === 'number' ? Number(e.target.value) : e.target.value)
                    }
                    className="studio-input text-xs"
                  />
                </div>
              );
            })}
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
      <div className="space-y-3 pt-3 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-700">自由スタイル・位置調整</span>
          <button
            type="button"
            onClick={() =>
              onUpdateElement(sec.id, el.id, (prev) => ({
                ...prev,
                style: {},
              }))
            }
            className="text-[11px] text-slate-500 hover:text-rose-600"
          >
            リセット
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="studio-label">占有カラム数</label>
            <select
              value={st.colSpan ?? 1}
              onChange={(e) => setStyle({ colSpan: Number(e.target.value) as 1 | 2 | 3 | 4 })}
              className="studio-input text-xs"
            >
              <option value={1}>1 カラム</option>
              <option value={2}>2 カラム</option>
              <option value={3}>3 カラム (全幅)</option>
            </select>
          </div>
          <div>
            <label className="studio-label">揃え</label>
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

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="studio-label">個別背景色</label>
            <div className="flex items-center gap-1.5">
              <input
                type="color"
                value={st.bgColor || '#FFFFFF'}
                onChange={(e) => setStyle({ bgColor: e.target.value })}
                className="w-7 h-7 rounded border border-slate-200 cursor-pointer shrink-0"
              />
              <button
                type="button"
                onClick={() => setStyle({ bgColor: undefined })}
                className="text-[10px] text-slate-500 hover:text-slate-800"
              >
                自動
              </button>
            </div>
          </div>
          <div>
            <label className="studio-label">文字色上書き</label>
            <div className="flex items-center gap-1.5">
              <input
                type="color"
                value={st.textColor || doc.theme.colors.text}
                onChange={(e) => setStyle({ textColor: e.target.value })}
                className="w-7 h-7 rounded border border-slate-200 cursor-pointer shrink-0"
              />
              <button
                type="button"
                onClick={() => setStyle({ textColor: undefined })}
                className="text-[10px] text-slate-500 hover:text-slate-800"
              >
                自動
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="studio-label">角丸 (px)</label>
            <input
              type="number"
              min={0}
              max={64}
              value={st.radius ?? ''}
              placeholder="自動"
              onChange={(e) =>
                setStyle({ radius: e.target.value === '' ? undefined : Number(e.target.value) })
              }
              className="studio-input text-xs"
            />
          </div>
          <div>
            <label className="studio-label">すりガラス Blur</label>
            <input
              type="number"
              min={0}
              max={32}
              value={st.backdropBlur ?? 0}
              onChange={(e) => setStyle({ backdropBlur: Number(e.target.value) })}
              className="studio-input text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="studio-label">X オフセット</label>
            <input
              type="number"
              min={-120}
              max={120}
              value={st.offsetX ?? 0}
              onChange={(e) => setStyle({ offsetX: Number(e.target.value) })}
              className="studio-input text-xs"
            />
          </div>
          <div>
            <label className="studio-label">Y オフセット</label>
            <input
              type="number"
              min={-120}
              max={120}
              value={st.offsetY ?? 0}
              onChange={(e) => setStyle({ offsetY: Number(e.target.value) })}
              className="studio-input text-xs"
            />
          </div>
          <div>
            <label className="studio-label">傾き (°)</label>
            <input
              type="number"
              min={-25}
              max={25}
              value={st.rotation ?? 0}
              onChange={(e) => setStyle({ rotation: Number(e.target.value) })}
              className="studio-input text-xs"
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <aside className="w-[360px] h-full bg-white border-l border-slate-200 flex flex-col shrink-0 z-20">
      {/* 上部タブ */}
      <div className="px-3 py-2.5 border-b border-slate-200 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl flex-1">
          <button
            type="button"
            onClick={() => onSelectTab('edit')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'edit' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            編集
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('prompt')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'prompt' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            プロンプト
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleOpen}
          title="右パネルを閉じる"
          className="p-2 rounded-xl text-slate-500 hover:bg-slate-100"
        >
          <PanelRightClose className="w-4 h-4" />
        </button>
      </div>

      {/* パネル本体 */}
      {activeTab === 'prompt' ? (
        <div className="flex-1 flex flex-col overflow-hidden p-3.5 gap-3">
          <div className="flex items-center justify-between gap-2 bg-indigo-50/70 border border-indigo-200/80 rounded-xl p-2.5">
            <label className="flex items-center gap-2 text-xs font-medium text-indigo-950 cursor-pointer">
              <input
                type="checkbox"
                checked={doc.includeMultiPageRule}
                onChange={(e) => onUpdateDocMeta({ includeMultiPageRule: e.target.checked })}
                className="accent-indigo-600"
              />
              他ページへの展開ルールを含める
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 py-2 px-3 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors inline-flex items-center justify-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'コピーしました' : 'プロンプトをコピー'}
            </button>
            <button
              type="button"
              title="Markdown ファイルとして保存"
              onClick={() => exportPromptMarkdown(doc.title, promptText)}
              className="py-2 px-3 rounded-xl border border-slate-200 text-slate-700 text-xs font-medium hover:bg-slate-50 inline-flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              .md
            </button>
          </div>

          <textarea
            readOnly
            value={promptText}
            className="flex-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-mono leading-relaxed text-slate-800 resize-none focus:outline-none"
          />
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {selection.type === 'page' && (
            <div className="space-y-4">
              <div className="text-xs font-bold text-slate-800 border-b border-slate-200 pb-2">
                ページ全体の設定・背景
              </div>

              <div>
                <label className="studio-label">基準ページタイトル</label>
                <input
                  type="text"
                  value={doc.title}
                  onChange={(e) => onUpdateDocMeta({ title: e.target.value })}
                  className="studio-input text-xs"
                />
              </div>

              <div>
                <label className="studio-label">サイトの目的・世界観</label>
                <textarea
                  rows={3}
                  value={doc.siteConcept}
                  onChange={(e) => onUpdateDocMeta({ siteConcept: e.target.value })}
                  className="studio-input text-xs"
                />
              </div>

              <div>
                <label className="studio-label">AI への補足メモ・禁止事項</label>
                <textarea
                  rows={2}
                  value={doc.customNotes}
                  onChange={(e) => onUpdateDocMeta({ customNotes: e.target.value })}
                  placeholder="例：過剰なネオン表現は使わない、余白を保つ..."
                  className="studio-input text-xs"
                />
              </div>

              <div className="pt-2 border-t border-slate-200">
                <div className="text-xs font-bold text-slate-800 mb-3">
                  ページ全体背景（模様・画像・色）
                </div>
                <BackgroundEditor
                  value={doc.pageBackground}
                  allowTransparent={false}
                  onChange={(nextBg) => onUpdateDocMeta({ pageBackground: nextBg })}
                />
              </div>
            </div>
          )}

          {selection.type === 'section' && selectedSection && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-slate-800">
                  セクション設定: {selectedSection.name}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectTarget({ type: 'page' })}
                  className="text-[11px] text-indigo-600 hover:underline"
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
                <label className="studio-label">役割メモ</label>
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
                  <label className="studio-label">レイアウト</label>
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
                    <option value="split-left">左右分割（左文字）</option>
                    <option value="split-right">左右分割（右文字）</option>
                    <option value="grid-2">2 カラム</option>
                    <option value="grid-3">3 カラム</option>
                    <option value="grid-4">4 カラム</option>
                    <option value="bento">Bento グリッド</option>
                    <option value="mobile-frame">スマホ実機枠</option>
                  </select>
                </div>
                <div>
                  <label className="studio-label">コンテナ質感</label>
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
                    <option value="transparent">背景透過</option>
                    <option value="card">カード</option>
                    <option value="glass">グラス（すりガラス）</option>
                    <option value="tonal">M3 トーナル</option>
                    <option value="bordered">枠線ボックス</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="studio-label">最大幅</label>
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
                    <option value="narrow">狭い (576px)</option>
                    <option value="medium">中 (896px)</option>
                    <option value="wide">広い (1152px)</option>
                    <option value="full">全幅</option>
                  </select>
                </div>
                <div>
                  <label className="studio-label">枠の角丸 (px)</label>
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
                  <label className="studio-label">要素間隔</label>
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
                  <label className="studio-label">上端ディバイダー</label>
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
                    <option value="none">なし</option>
                    <option value="wave">ウェーブ</option>
                    <option value="diagonal">斜めカット</option>
                    <option value="curve">カーブ</option>
                  </select>
                </div>
                <div>
                  <label className="studio-label">下端ディバイダー</label>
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
                    <option value="none">なし</option>
                    <option value="wave">ウェーブ</option>
                    <option value="diagonal">斜めカット</option>
                    <option value="curve">カーブ</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200">
                <div className="text-xs font-bold text-slate-800 mb-3">
                  このセクションの個別背景（模様・画像）
                </div>
                <BackgroundEditor
                  value={selectedSection.background}
                  allowTransparent={true}
                  onChange={(nextBg) =>
                    onUpdateSection(selectedSection.id, (s) => ({ ...s, background: nextBg }))
                  }
                />
              </div>
            </div>
          )}

          {selection.type === 'element' && selectedSection && selectedElement && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <button
                  type="button"
                  onClick={() =>
                    onSelectTarget({ type: 'section', sectionId: selectedSection.id })
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  {selectedSection.name}
                </button>
                <span className="text-xs font-bold text-slate-800">{selectedElement.label}</span>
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
