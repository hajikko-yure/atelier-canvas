import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bot,
  ChevronRight,
  Copy,
  Layers,
  LayoutGrid,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  PlusSquare,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ELEMENT_CATALOG,
  ELEMENT_CATEGORY_LABELS,
  SECTION_TEMPLATES,
} from '../data/catalog';
import { STARTER_TEMPLATES } from '../data/starters';
import { COLOR_PALETTES, FONT_PAIRS, STYLE_PRESETS } from '../data/themes';
import type {
  AiSettings,
  ElementKind,
  ProjectDocument,
  SelectionTarget,
  ThemeConfig,
} from '../types/studio';
import { BackgroundEditor } from './BackgroundEditor';

export type LeftTabId = 'templates' | 'components' | 'layers' | 'theme' | 'ai';

interface LeftDrawerProps {
  activeTab: LeftTabId;
  open: boolean;
  doc: ProjectDocument;
  selection: SelectionTarget;
  aiSettings: AiSettings;
  onSelectTab: (tab: LeftTabId) => void;
  onToggleOpen: () => void;
  onApplyStarter: (starterId: string) => void;
  onAddSection: (templateId: string) => void;
  onAddElement: (kind: ElementKind) => void;
  onSelectTarget: (target: SelectionTarget) => void;
  onMoveSection: (sectionId: string, dir: -1 | 1) => void;
  onDuplicateSection: (sectionId: string) => void;
  onDeleteSection: (sectionId: string) => void;
  onMoveElement: (sectionId: string, elementId: string, dir: -1 | 1) => void;
  onDeleteElement: (sectionId: string, elementId: string) => void;
  onUpdateTheme: (next: ThemeConfig) => void;
  onUpdatePageBackground: (next: ProjectDocument['pageBackground']) => void;
  onUpdateAiSettings: (next: AiSettings) => void;
  onOpenAiModal: () => void;
}

export const LeftDrawer: React.FC<LeftDrawerProps> = ({
  activeTab,
  open,
  doc,
  selection,
  aiSettings,
  onSelectTab,
  onToggleOpen,
  onApplyStarter,
  onAddSection,
  onAddElement,
  onSelectTarget,
  onMoveSection,
  onDuplicateSection,
  onDeleteSection,
  onMoveElement,
  onDeleteElement,
  onUpdateTheme,
  onUpdatePageBackground,
  onUpdateAiSettings,
  onOpenAiModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [themeSubTab, setThemeSubTab] = useState<'style' | 'background'>('background');

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ELEMENT_CATALOG;
    return ELEMENT_CATALOG.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.kind.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const categories: Array<'web-content' | 'm3-action' | 'm3-nav' | 'm3-input'> = [
    'web-content',
    'm3-action',
    'm3-nav',
    'm3-input',
  ];

  const railItems: Array<{ id: LeftTabId; label: string; icon: React.ReactNode }> = [
    { id: 'templates', label: 'テンプレート', icon: <LayoutGrid className="w-5 h-5" /> },
    { id: 'components', label: '部品・追加', icon: <PlusSquare className="w-5 h-5" /> },
    { id: 'layers', label: 'レイヤー', icon: <Layers className="w-5 h-5" /> },
    { id: 'theme', label: '背景・テーマ', icon: <Palette className="w-5 h-5" /> },
    { id: 'ai', label: 'AI 設定', icon: <Bot className="w-5 h-5" /> },
  ];

  const applyPalette = (paletteId: string) => {
    const found = COLOR_PALETTES.find((p) => p.id === paletteId);
    if (!found) return;
    const isDark = found.id === 'midnight-cyan';
    onUpdateTheme({
      ...doc.theme,
      paletteId: found.id,
      colors: { ...found },
      darkSurface: isDark,
    });
    onUpdatePageBackground({
      ...doc.pageBackground,
      solidColor: found.surface,
      gradientStart: found.surface,
      gradientEnd: found.primaryContainer,
      patternColor: found.primary,
      meshColors: [found.primaryContainer, found.secondaryContainer, found.surface],
    });
  };

  const applyStylePreset = (presetId: ThemeConfig['stylePreset']) => {
    const found = STYLE_PRESETS.find((s) => s.id === presetId);
    if (!found) return;
    onUpdateTheme({
      ...doc.theme,
      stylePreset: found.id,
      radiusScale: found.defaultRadius,
      motionFeel: found.defaultMotion,
      borderStrength: found.defaultBorder,
      elevationStyle: found.defaultElevation,
      fontPair: found.defaultFontPair,
    });
  };

  return (
    <aside className="flex h-full shrink-0 bg-white border-r border-slate-200 select-none z-20">
      {/* アイコンレール */}
      <div className="w-14 bg-slate-50 border-r border-slate-200 flex flex-col items-center py-3 justify-between">
        <div className="flex flex-col items-center gap-2 w-full">
          <div
            className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs mb-2"
            title="Atelier Canvas"
          >
            <Sparkles className="w-4 h-4" />
          </div>

          {railItems.map((item) => {
            const active = open && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                aria-label={item.label}
                onClick={() => {
                  if (active) {
                    onToggleOpen();
                  } else {
                    onSelectTab(item.id);
                    if (!open) onToggleOpen();
                  }
                }}
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                  active
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-slate-500 hover:bg-slate-200/60 hover:text-slate-900'
                }`}
              >
                {item.icon}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onToggleOpen}
          title={open ? '左パネルを閉じる' : '左パネルを開く'}
          aria-label={open ? '左パネルを閉じる' : '左パネルを開く'}
          className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-200/60 hover:text-slate-900"
        >
          {open ? <PanelLeftClose className="w-5 h-5" /> : <PanelLeftOpen className="w-5 h-5" />}
        </button>
      </div>

      {/* ドロワー本体 */}
      {open && (
        <div className="w-80 flex flex-col h-full bg-white overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between shrink-0">
            <h2 className="text-sm font-semibold text-slate-800">
              {railItems.find((r) => r.id === activeTab)?.label}
            </h2>
            <span className="text-[11px] text-slate-400">Atelier Canvas</span>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
            {/* テンプレート */}
            {activeTab === 'templates' && (
              <div className="space-y-2.5">
                <p className="text-xs text-slate-500 leading-relaxed">
                  1クリックで世界観と構成を切り替えます。ここから自由に背景模様や部品を差し替えられます。
                </p>
                {STARTER_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => onApplyStarter(tpl.id)}
                    className="w-full text-left p-3 rounded-2xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30 transition-all group"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-semibold text-slate-800 group-hover:text-indigo-700">
                        {tpl.name}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 shrink-0">
                        {tpl.tag}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">{tpl.description}</p>
                  </button>
                ))}
              </div>
            )}

            {/* 部品・セクション追加 */}
            {activeTab === 'components' && (
              <div className="space-y-4">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="部品を検索..."
                    className="studio-input pl-8 text-xs"
                  />
                </div>

                {!searchQuery && (
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
                      セクションを追加
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {SECTION_TEMPLATES.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => onAddSection(st.id)}
                          title={st.description}
                          className="flex items-center gap-2 p-2 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 text-left transition-colors"
                        >
                          <span className="material-symbols-rounded text-base text-indigo-600 shrink-0">
                            {st.icon}
                          </span>
                          <span className="text-[11px] font-medium text-slate-700 leading-tight truncate">
                            {st.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {categories.map((cat) => {
                  const items = filteredCatalog.filter((c) => c.category === cat);
                  if (items.length === 0) return null;
                  return (
                    <div key={cat}>
                      <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
                        {ELEMENT_CATEGORY_LABELS[cat]}
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {items.map((item) => (
                          <button
                            key={item.kind}
                            type="button"
                            onClick={() => onAddElement(item.kind)}
                            title={item.description}
                            className="flex flex-col items-start gap-1 p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-indigo-50/40 hover:border-indigo-400 text-left transition-all"
                          >
                            <span className="material-symbols-rounded text-lg text-slate-700">
                              {item.icon}
                            </span>
                            <span className="text-[11px] font-medium text-slate-800 leading-tight">
                              {item.name}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* レイヤー */}
            {activeTab === 'layers' && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => onSelectTarget({ type: 'page' })}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                    selection.type === 'page'
                      ? 'bg-indigo-50 border-indigo-400 text-indigo-800'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>ページ全体（背景・テーマ）</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                {doc.sections.map((sec, sIdx) => {
                  const isSecSelected = selection.type === 'section' && selection.sectionId === sec.id;
                  return (
                    <div
                      key={sec.id}
                      className={`rounded-xl border transition-colors ${
                        isSecSelected ? 'border-indigo-400 bg-indigo-50/30' : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between px-2.5 py-2 gap-1">
                        <button
                          type="button"
                          onClick={() => onSelectTarget({ type: 'section', sectionId: sec.id })}
                          className="flex-1 text-left text-xs font-semibold text-slate-800 truncate"
                        >
                          {sIdx + 1}. {sec.name}
                        </button>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            title="上へ"
                            onClick={() => onMoveSection(sec.id, -1)}
                            disabled={sIdx === 0}
                            className="p-1 rounded hover:bg-slate-200/70 text-slate-500 disabled:opacity-30"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            title="下へ"
                            onClick={() => onMoveSection(sec.id, 1)}
                            disabled={sIdx === doc.sections.length - 1}
                            className="p-1 rounded hover:bg-slate-200/70 text-slate-500 disabled:opacity-30"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            title="複製"
                            onClick={() => onDuplicateSection(sec.id)}
                            className="p-1 rounded hover:bg-slate-200/70 text-slate-500"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            title="削除"
                            onClick={() => onDeleteSection(sec.id)}
                            className="p-1 rounded hover:bg-rose-100 text-slate-500 hover:text-rose-600"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {sec.elements.length > 0 && (
                        <div className="px-2 pb-2 space-y-1 border-t border-slate-100 pt-1.5">
                          {sec.elements.map((el, eIdx) => {
                            const isElSelected =
                              selection.type === 'element' && selection.elementId === el.id;
                            return (
                              <div
                                key={el.id}
                                className={`flex items-center justify-between px-2 py-1 rounded-lg text-[11px] ${
                                  isElSelected
                                    ? 'bg-indigo-100 text-indigo-800 font-medium'
                                    : 'text-slate-600 hover:bg-slate-100'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    onSelectTarget({
                                      type: 'element',
                                      sectionId: sec.id,
                                      elementId: el.id,
                                    })
                                  }
                                  className="flex-1 text-left truncate"
                                >
                                  {el.label}
                                </button>
                                <div className="flex items-center gap-0.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => onMoveElement(sec.id, el.id, -1)}
                                    disabled={eIdx === 0}
                                    className="p-0.5 hover:text-slate-900 disabled:opacity-30"
                                  >
                                    <ArrowUp className="w-2.5 h-2.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onMoveElement(sec.id, el.id, 1)}
                                    disabled={eIdx === sec.elements.length - 1}
                                    className="p-0.5 hover:text-slate-900 disabled:opacity-30"
                                  >
                                    <ArrowDown className="w-2.5 h-2.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onDeleteElement(sec.id, el.id)}
                                    className="p-0.5 hover:text-rose-600"
                                  >
                                    <Trash2 className="w-2.5 h-2.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* 背景・テーマ */}
            {activeTab === 'theme' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setThemeSubTab('background')}
                    className={`py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      themeSubTab === 'background'
                        ? 'bg-white text-indigo-700 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    ページ背景・模様
                  </button>
                  <button
                    type="button"
                    onClick={() => setThemeSubTab('style')}
                    className={`py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      themeSubTab === 'style'
                        ? 'bg-white text-indigo-700 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    色・書体・質感
                  </button>
                </div>

                {themeSubTab === 'background' ? (
                  <BackgroundEditor
                    value={doc.pageBackground}
                    allowTransparent={false}
                    onChange={onUpdatePageBackground}
                  />
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="studio-label">デザイン方向性プリセット</label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {STYLE_PRESETS.map((sp) => (
                          <button
                            key={sp.id}
                            type="button"
                            onClick={() => applyStylePreset(sp.id)}
                            className={`p-2 rounded-xl border text-left transition-all ${
                              doc.theme.stylePreset === sp.id
                                ? 'border-indigo-600 bg-indigo-50/70'
                                : 'border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div className="text-xs font-semibold text-slate-800">{sp.name}</div>
                            <div className="text-[10px] text-slate-500 leading-snug mt-0.5 line-clamp-2">
                              {sp.summary}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="studio-label">カラーパレット</label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {COLOR_PALETTES.map((pal) => (
                          <button
                            key={pal.id}
                            type="button"
                            onClick={() => applyPalette(pal.id)}
                            className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all ${
                              doc.theme.paletteId === pal.id
                                ? 'border-indigo-600 bg-indigo-50/60'
                                : 'border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex -space-x-1 shrink-0">
                              <span
                                className="w-4 h-4 rounded-full border border-white"
                                style={{ backgroundColor: pal.primary }}
                              />
                              <span
                                className="w-4 h-4 rounded-full border border-white"
                                style={{ backgroundColor: pal.primaryContainer }}
                              />
                              <span
                                className="w-4 h-4 rounded-full border border-white"
                                style={{ backgroundColor: pal.surface }}
                              />
                            </div>
                            <span className="text-[11px] font-medium text-slate-700 truncate">
                              {pal.name}
                            </span>
                          </button>
                        ))}
                      </div>

                      <div className="mt-2.5 grid grid-cols-3 gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200">
                        <label className="text-[10px] text-slate-600 flex flex-col items-center gap-1">
                          <input
                            type="color"
                            value={doc.theme.colors.primary}
                            onChange={(e) =>
                              onUpdateTheme({
                                ...doc.theme,
                                colors: { ...doc.theme.colors, primary: e.target.value },
                              })
                            }
                            className="w-7 h-7 rounded cursor-pointer"
                          />
                          主色
                        </label>
                        <label className="text-[10px] text-slate-600 flex flex-col items-center gap-1">
                          <input
                            type="color"
                            value={doc.theme.colors.surface}
                            onChange={(e) =>
                              onUpdateTheme({
                                ...doc.theme,
                                colors: { ...doc.theme.colors, surface: e.target.value },
                              })
                            }
                            className="w-7 h-7 rounded cursor-pointer"
                          />
                          背景面
                        </label>
                        <label className="text-[10px] text-slate-600 flex flex-col items-center gap-1">
                          <input
                            type="color"
                            value={doc.theme.colors.text}
                            onChange={(e) =>
                              onUpdateTheme({
                                ...doc.theme,
                                colors: { ...doc.theme.colors, text: e.target.value },
                              })
                            }
                            className="w-7 h-7 rounded cursor-pointer"
                          />
                          文字色
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="studio-label">書体ペア</label>
                      <select
                        value={doc.theme.fontPair}
                        onChange={(e) =>
                          onUpdateTheme({
                            ...doc.theme,
                            fontPair: e.target.value as ThemeConfig['fontPair'],
                          })
                        }
                        className="studio-input text-xs"
                      >
                        {FONT_PAIRS.map((fp) => (
                          <option key={fp.id} value={fp.id}>
                            {fp.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="studio-label">角丸スケール</label>
                        <select
                          value={doc.theme.radiusScale}
                          onChange={(e) =>
                            onUpdateTheme({
                              ...doc.theme,
                              radiusScale: e.target.value as ThemeConfig['radiusScale'],
                            })
                          }
                          className="studio-input text-xs"
                        >
                          <option value="sharp">シャープ (4px)</option>
                          <option value="balanced">バランス (14px)</option>
                          <option value="expressive">M3E 標準 (24px)</option>
                          <option value="pill">ピル強調 (32px)</option>
                        </select>
                      </div>
                      <div>
                        <label className="studio-label">影の質感</label>
                        <select
                          value={doc.theme.elevationStyle}
                          onChange={(e) =>
                            onUpdateTheme({
                              ...doc.theme,
                              elevationStyle: e.target.value as ThemeConfig['elevationStyle'],
                            })
                          }
                          className="studio-input text-xs"
                        >
                          <option value="flat">フラット</option>
                          <option value="soft">ソフトシャドウ</option>
                          <option value="expressive">M3E エレベーション</option>
                          <option value="hard-offset">ハードオフセット</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* AI 設定 */}
            {activeTab === 'ai' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-500 leading-relaxed">
                  手持ちの API キーを設定すると、「AI にたたき台を頼む」からレイアウトや配色案を生成できます。キーはこのブラウザ内にのみ保存され、設定した接続先へ直接送信されます。
                </p>

                <div>
                  <label className="studio-label">プロバイダ</label>
                  <select
                    value={aiSettings.provider}
                    onChange={(e) => {
                      const provider = e.target.value as AiSettings['provider'];
                      const defaults: Record<AiSettings['provider'], { baseUrl: string; model: string }> = {
                        'openai-compatible': {
                          baseUrl: 'https://api.openai.com/v1',
                          model: 'gpt-4o-mini',
                        },
                        gemini: {
                          baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
                          model: 'gemini-2.5-flash',
                        },
                        anthropic: {
                          baseUrl: 'https://api.anthropic.com/v1',
                          model: 'claude-3-5-sonnet-latest',
                        },
                      };
                      onUpdateAiSettings({
                        ...aiSettings,
                        provider,
                        baseUrl: defaults[provider].baseUrl,
                        model: defaults[provider].model,
                      });
                    }}
                    className="studio-input text-xs"
                  >
                    <option value="openai-compatible">OpenAI / 互換 API</option>
                    <option value="gemini">Google Gemini API</option>
                    <option value="anthropic">Anthropic Claude API</option>
                  </select>
                </div>

                <div>
                  <label className="studio-label">ベース URL</label>
                  <input
                    type="text"
                    value={aiSettings.baseUrl}
                    onChange={(e) => onUpdateAiSettings({ ...aiSettings, baseUrl: e.target.value })}
                    className="studio-input text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="studio-label">モデル ID</label>
                  <input
                    type="text"
                    value={aiSettings.model}
                    onChange={(e) => onUpdateAiSettings({ ...aiSettings, model: e.target.value })}
                    className="studio-input text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="studio-label">API キー</label>
                  <input
                    type="password"
                    value={aiSettings.apiKey}
                    placeholder="sk-... / AIza..."
                    onChange={(e) => onUpdateAiSettings({ ...aiSettings, apiKey: e.target.value })}
                    className="studio-input text-xs font-mono"
                  />
                </div>

                <button
                  type="button"
                  onClick={onOpenAiModal}
                  className="w-full py-2.5 px-3 rounded-xl bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  AI にデザイン案を作らせる
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  );
};
