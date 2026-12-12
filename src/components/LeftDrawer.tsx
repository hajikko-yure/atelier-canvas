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
  isCompactScreen: boolean;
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
  onDuplicateElement: (sectionId: string, elementId: string) => void;
  onDeleteElement: (sectionId: string, elementId: string) => void;
  onUpdateTheme: (next: ThemeConfig) => void;
  onUpdatePageBackground: (next: ProjectDocument['pageBackground']) => void;
  onUpdateThemeAndBackground: (nextTheme: ThemeConfig, nextBg: ProjectDocument['pageBackground']) => void;
  onUpdateAiSettings: (next: AiSettings) => void;
  onOpenAiModal: () => void;
}

function safeColorHex(raw: string, fallback = '#18181B'): string {
  return /^#[0-9A-Fa-f]{6}$/.test(raw) ? raw : fallback;
}

function isDarkColorHex(hex: string): boolean {
  const m = /^#([0-9A-Fa-f]{6})$/.exec(hex);
  if (!m) return false;
  const r = parseInt(m[1].slice(0, 2), 16);
  const g = parseInt(m[1].slice(2, 4), 16);
  const b = parseInt(m[1].slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 < 128;
}

export const LeftDrawer: React.FC<LeftDrawerProps> = ({
  activeTab,
  open,
  isCompactScreen,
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
  onDuplicateElement,
  onDeleteElement,
  onUpdateTheme,
  onUpdatePageBackground,
  onUpdateThemeAndBackground,
  onUpdateAiSettings,
  onOpenAiModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [themeSubTab, setThemeSubTab] = useState<'style' | 'background'>('background');

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SECTION_TEMPLATES;
    return SECTION_TEMPLATES.filter(
      (st) =>
        st.name.toLowerCase().includes(q) ||
        st.description.toLowerCase().includes(q) ||
        st.id.toLowerCase().includes(q)
    );
  }, [searchQuery]);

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

  const mainRailItems: Array<{ id: LeftTabId; label: string; icon: React.ReactNode }> = [
    { id: 'templates', label: 'テンプレート', icon: <LayoutGrid className="w-[18px] h-[18px]" /> },
    { id: 'components', label: '追加', icon: <PlusSquare className="w-[18px] h-[18px]" /> },
    { id: 'theme', label: '背景・デザイン', icon: <Palette className="w-[18px] h-[18px]" /> },
    { id: 'layers', label: '構成', icon: <Layers className="w-[18px] h-[18px]" /> },
  ];

  const applyPalette = (paletteId: string) => {
    const found = COLOR_PALETTES.find((p) => p.id === paletteId);
    if (!found) return;
    const isDark = found.id === 'midnight-cyan';
    onUpdateThemeAndBackground(
      {
        ...doc.theme,
        paletteId: found.id,
        colors: { ...found },
        darkSurface: isDark,
      },
      {
        ...doc.pageBackground,
        solidColor: found.surface,
        gradientStart: found.surface,
        gradientEnd: found.primaryContainer,
        patternColor: found.primary,
        meshColors: [found.primaryContainer, found.secondaryContainer, found.surface],
      }
    );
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

  const allTabMeta: Record<LeftTabId, string> = {
    templates: 'テンプレート',
    components: 'セクション・パーツ追加',
    theme: '背景・デザイン',
    layers: 'ページ構成',
    ai: 'AI アシスト設定',
  };

  return (
    <aside className="flex h-full shrink-0 bg-white border-r border-[#E5E5E2] select-none z-20">
      {/* スリムアイコンレール */}
      <div className="w-[52px] bg-[#F8F8F7] border-r border-[#E5E5E2] flex flex-col items-center py-2.5 justify-between">
        <div className="flex flex-col items-center gap-1.5 w-full">
          <div
            className="w-8 h-8 rounded-lg bg-zinc-900 text-white flex items-center justify-center mb-2"
            title="Atelier Canvas"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
              <rect x="4" y="4" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" />
              <rect
                x="10"
                y="10"
                width="10"
                height="10"
                rx="2"
                fill="currentColor"
                fillOpacity="0.18"
                stroke="currentColor"
                strokeWidth="1.8"
              />
            </svg>
          </div>

          {mainRailItems.map((item) => {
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
                className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                  active
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900'
                }`}
              >
                {item.icon}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <button
            type="button"
            title="AI アシスト設定"
            aria-label="AI アシスト設定"
            onClick={() => {
              if (open && activeTab === 'ai') {
                onToggleOpen();
              } else {
                onSelectTab('ai');
                if (!open) onToggleOpen();
              }
            }}
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
              open && activeTab === 'ai'
                ? 'bg-zinc-900 text-white'
                : 'text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900'
            }`}
          >
            <Bot className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={onToggleOpen}
            title={open ? '左パネルを閉じる' : '左パネルを開く'}
            aria-label={open ? '左パネルを閉じる' : '左パネルを開く'}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900"
          >
            {open ? <PanelLeftClose className="w-[18px] h-[18px]" /> : <PanelLeftOpen className="w-[18px] h-[18px]" />}
          </button>
        </div>
      </div>

      {/* ドロワー本体（狭幅時はキャンバスを潰さないようオーバーレイ化） */}
      {open && (
        <div
          className={`w-[272px] max-w-[calc(100vw-52px)] flex flex-col h-full bg-white overflow-hidden ${
            isCompactScreen
              ? 'fixed inset-y-0 left-[52px] z-40 shadow-2xl border-r border-[#E5E5E2]'
              : ''
          }`}
        >
          <div className="px-3.5 py-3 border-b border-[#E5E5E2] flex items-center justify-between shrink-0">
            <h2 className="text-xs font-bold text-zinc-900 tracking-wide">
              {allTabMeta[activeTab]}
            </h2>
            <span className="text-[10px] text-zinc-400 font-medium">Atelier Canvas</span>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-4">
            {/* テンプレート */}
            {activeTab === 'templates' && (
              <div className="space-y-2.5">
                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  クリックするとデザイン全体を切り替えます。あとから色や背景を自由に変更できます。
                </p>
                {STARTER_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => onApplyStarter(tpl.id)}
                    className="w-full text-left rounded-xl border border-[#E5E5E2] hover:border-zinc-900 bg-white transition-all group overflow-hidden"
                  >
                    {/* ミニカラープレビュー帯 */}
                    <div
                      className="h-9 px-3 flex items-center justify-between border-b border-[#E5E5E2]/70"
                      style={{ backgroundColor: tpl.previewColors[0] }}
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/10"
                          style={{ backgroundColor: tpl.previewColors[1] }}
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/10"
                          style={{ backgroundColor: tpl.previewColors[2] }}
                        />
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/85 text-zinc-700 font-medium border border-black/5">
                        {tpl.tag}
                      </span>
                    </div>
                    <div className="p-2.5">
                      <div className="text-xs font-semibold text-zinc-900 mb-1">
                        {tpl.name}
                      </div>
                      <p className="text-[11px] text-zinc-500 leading-relaxed">
                        {tpl.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* 追加（セクション＆パーツ） */}
            {activeTab === 'components' && (
              <div className="space-y-4">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="パーツを検索..."
                    className="studio-input pl-8 text-xs"
                  />
                </div>

                <div className="text-[11px] text-zinc-400">
                  クリックまたはドラッグで追加できます
                </div>

                {filteredSections.length > 0 && (
                  <div>
                    <div className="text-[11px] font-semibold text-zinc-500 mb-2">
                      セクションを追加
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {filteredSections.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('application/x-atelier-section', st.id);
                            e.dataTransfer.effectAllowed = 'copy';
                          }}
                          onClick={() => onAddSection(st.id)}
                          title={st.description}
                          className="flex items-center gap-1.5 px-2 py-2 rounded-lg border border-[#E5E5E2] bg-white hover:border-zinc-900 hover:bg-[#F8F8F7] text-left transition-colors cursor-grab active:cursor-grabbing"
                        >
                          <span className="material-symbols-rounded text-base text-zinc-700 shrink-0">
                            {st.icon}
                          </span>
                          <span className="text-[11px] font-medium text-zinc-800 leading-tight whitespace-nowrap">
                            {st.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {filteredSections.length === 0 && filteredCatalog.length === 0 && (
                  <div className="py-8 text-center text-xs text-zinc-400">
                    一致する項目が見つかりません
                  </div>
                )}

                {categories.map((cat) => {
                  const items = filteredCatalog.filter((c) => c.category === cat);
                  if (items.length === 0) return null;
                  return (
                    <div key={cat}>
                      <div className="text-[11px] font-semibold text-zinc-500 mb-2">
                        {ELEMENT_CATEGORY_LABELS[cat]}
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {items.map((item) => (
                          <button
                            key={item.kind}
                            type="button"
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData('application/x-atelier-element', item.kind);
                              e.dataTransfer.effectAllowed = 'copy';
                            }}
                            onClick={() => onAddElement(item.kind)}
                            title={item.description}
                            className="flex items-center gap-1.5 px-2 py-2 rounded-lg border border-[#E5E5E2] bg-[#F8F8F7] hover:bg-white hover:border-zinc-900 text-left transition-all cursor-grab active:cursor-grabbing"
                          >
                            <span className="material-symbols-rounded text-base text-zinc-700 shrink-0">
                              {item.icon}
                            </span>
                            <span className="text-[11px] font-medium text-zinc-800 leading-tight whitespace-nowrap">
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

            {/* 構成（レイヤー） */}
            {activeTab === 'layers' && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => onSelectTarget({ type: 'page' })}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                    selection.type === 'page'
                      ? 'bg-zinc-900 border-zinc-900 text-white'
                      : 'bg-[#F8F8F7] border-[#E5E5E2] text-zinc-700 hover:bg-zinc-100'
                  }`}
                >
                  <span>ページ全体</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                {doc.sections.map((sec, sIdx) => {
                  const isSecSelected = selection.type === 'section' && selection.sectionId === sec.id;
                  return (
                    <div
                      key={sec.id}
                      className={`rounded-lg border transition-colors ${
                        isSecSelected ? 'border-blue-600 bg-blue-50/30' : 'border-[#E5E5E2] bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between px-2.5 py-2 gap-1">
                        <button
                          type="button"
                          onClick={() => onSelectTarget({ type: 'section', sectionId: sec.id })}
                          className="flex-1 text-left text-xs font-semibold text-zinc-800 truncate"
                        >
                          {sIdx + 1}. {sec.name}
                        </button>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            title="上へ"
                            onClick={() => onMoveSection(sec.id, -1)}
                            disabled={sIdx === 0}
                            className="p-1 rounded hover:bg-zinc-200/70 text-zinc-500 disabled:opacity-30"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            title="下へ"
                            onClick={() => onMoveSection(sec.id, 1)}
                            disabled={sIdx === doc.sections.length - 1}
                            className="p-1 rounded hover:bg-zinc-200/70 text-zinc-500 disabled:opacity-30"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            title="複製"
                            onClick={() => onDuplicateSection(sec.id)}
                            className="p-1 rounded hover:bg-zinc-200/70 text-zinc-500"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            title="削除"
                            onClick={() => onDeleteSection(sec.id)}
                            className="p-1 rounded hover:bg-rose-100 text-zinc-500 hover:text-rose-600"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {sec.elements.length > 0 && (
                        <div className="px-2 pb-2 space-y-1 border-t border-[#E5E5E2]/60 pt-1.5">
                          {sec.elements.map((el, eIdx) => {
                            const isElSelected =
                              selection.type === 'element' && selection.elementId === el.id;
                            return (
                              <div
                                key={el.id}
                                className={`flex items-center justify-between px-2 py-1 rounded-md text-[11px] ${
                                  isElSelected
                                    ? 'bg-blue-50 text-blue-700 font-semibold'
                                    : 'text-zinc-600 hover:bg-[#F8F8F7]'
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
                                    title="上へ"
                                    aria-label={`${el.label}を前へ`}
                                    onClick={() => onMoveElement(sec.id, el.id, -1)}
                                    disabled={eIdx === 0}
                                    className="p-0.5 hover:text-zinc-900 disabled:opacity-30"
                                  >
                                    <ArrowUp className="w-2.5 h-2.5" />
                                  </button>
                                  <button
                                    type="button"
                                    title="下へ"
                                    aria-label={`${el.label}を後ろへ`}
                                    onClick={() => onMoveElement(sec.id, el.id, 1)}
                                    disabled={eIdx === sec.elements.length - 1}
                                    className="p-0.5 hover:text-zinc-900 disabled:opacity-30"
                                  >
                                    <ArrowDown className="w-2.5 h-2.5" />
                                  </button>
                                  <button
                                    type="button"
                                    title="複製"
                                    aria-label={`${el.label}を複製`}
                                    onClick={() => onDuplicateElement(sec.id, el.id)}
                                    className="p-0.5 hover:text-zinc-900"
                                  >
                                    <Copy className="w-2.5 h-2.5" />
                                  </button>
                                  <button
                                    type="button"
                                    title="削除"
                                    aria-label={`${el.label}を削除`}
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

            {/* 背景・デザイン */}
            {activeTab === 'theme' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-1 bg-[#F3F3F1] p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setThemeSubTab('background')}
                    className={`py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      themeSubTab === 'background'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600'
                    }`}
                  >
                    背景・模様・画像
                  </button>
                  <button
                    type="button"
                    onClick={() => setThemeSubTab('style')}
                    className={`py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      themeSubTab === 'style'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600'
                    }`}
                  >
                    配色・書体・質感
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
                      <label className="studio-label">全体の雰囲気</label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {STYLE_PRESETS.map((sp) => (
                          <button
                            key={sp.id}
                            type="button"
                            onClick={() => applyStylePreset(sp.id)}
                            className={`p-2 rounded-lg border text-left transition-all ${
                              doc.theme.stylePreset === sp.id
                                ? 'border-zinc-900 bg-zinc-100'
                                : 'border-[#E5E5E2] hover:border-zinc-400'
                            }`}
                          >
                            <div className="text-[11px] font-semibold text-zinc-900">{sp.name}</div>
                            <div className="text-[10px] text-zinc-500 leading-snug mt-0.5 line-clamp-2">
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
                            className={`flex flex-col items-start gap-1.5 p-2 rounded-lg border text-left transition-all ${
                              doc.theme.paletteId === pal.id
                                ? 'border-zinc-900 bg-zinc-100'
                                : 'border-[#E5E5E2] hover:border-zinc-400'
                            }`}
                          >
                            <div className="flex items-center gap-1">
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-black/10"
                                style={{ backgroundColor: pal.primary }}
                              />
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-black/10"
                                style={{ backgroundColor: pal.primaryContainer }}
                              />
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-black/10"
                                style={{ backgroundColor: pal.surface }}
                              />
                            </div>
                            <span className="text-[11px] font-medium text-zinc-800 whitespace-nowrap">
                              {pal.name}
                            </span>
                          </button>
                        ))}
                      </div>

                      <div className="mt-2.5 grid grid-cols-3 gap-2 bg-[#F8F8F7] p-2 rounded-xl border border-[#E5E5E2]">
                        <label className="text-[10px] text-zinc-600 flex flex-col items-center gap-1">
                          <input
                            type="color"
                            value={safeColorHex(doc.theme.colors.primary, '#1B5E4A')}
                            onChange={(e) =>
                              onUpdateTheme({
                                ...doc.theme,
                                paletteId: 'custom',
                                colors: { ...doc.theme.colors, primary: e.target.value },
                              })
                            }
                            className="w-7 h-7 rounded cursor-pointer"
                          />
                          メイン色
                        </label>
                        <label className="text-[10px] text-zinc-600 flex flex-col items-center gap-1">
                          <input
                            type="color"
                            value={safeColorHex(doc.theme.colors.surface, '#FAFAF8')}
                            onChange={(e) => {
                              const nextSurface = e.target.value;
                              const dark = isDarkColorHex(nextSurface);
                              onUpdateThemeAndBackground(
                                {
                                  ...doc.theme,
                                  paletteId: 'custom',
                                  darkSurface: dark,
                                  colors: { ...doc.theme.colors, surface: nextSurface },
                                },
                                {
                                  ...doc.pageBackground,
                                  solidColor: nextSurface,
                                }
                              );
                            }}
                            className="w-7 h-7 rounded cursor-pointer"
                          />
                          背景面
                        </label>
                        <label className="text-[10px] text-zinc-600 flex flex-col items-center gap-1">
                          <input
                            type="color"
                            value={safeColorHex(doc.theme.colors.text, '#141413')}
                            onChange={(e) =>
                              onUpdateTheme({
                                ...doc.theme,
                                paletteId: 'custom',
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
                      <label className="studio-label">書体</label>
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
                        <label className="studio-label">角の丸み</label>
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
                          <option value="sharp">四角め (4px)</option>
                          <option value="balanced">ほどよい丸み (14px)</option>
                          <option value="expressive">丸め (20px)</option>
                          <option value="pill">ふんわり (28px)</option>
                        </select>
                      </div>
                      <div>
                        <label className="studio-label">影の強さ</label>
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
                          <option value="flat">影なし</option>
                          <option value="soft">やさしい影</option>
                          <option value="expressive">立体的</option>
                          <option value="hard-offset">くっきり影</option>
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
                <p className="text-xs text-zinc-500 leading-relaxed">
                  API キーを登録すると、作りたいサイトのイメージを言葉で伝えて最初のページ構成を作成できます。キーはこのブラウザ内にのみ保存されます。
                </p>

                <div>
                  <label className="studio-label">接続先</label>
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
                  <label className="studio-label">接続 URL</label>
                  <input
                    type="text"
                    value={aiSettings.baseUrl}
                    onChange={(e) => onUpdateAiSettings({ ...aiSettings, baseUrl: e.target.value })}
                    className="studio-input text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="studio-label">モデル名</label>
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
                  className="w-full py-2.5 px-3 rounded-xl bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  AI で構成案を作成する
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  );
};
