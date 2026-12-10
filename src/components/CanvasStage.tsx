import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  FolderOpen,
  Hand,
  Maximize2,
  Monitor,
  MousePointer2,
  Play,
  Plus,
  Redo2,
  Smartphone,
  Sparkles,
  Square,
  Tablet,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  getBaseBackgroundStyle,
  getImageLayerStyle,
  getPatternLayerStyle,
} from '../data/patterns';
import type {
  BackgroundConfig,
  DeviceViewport,
  DividerKind,
  ProjectDocument,
  SectionBlock,
  SelectionTarget,
} from '../types/studio';
import { CanvasElementRenderer } from './CanvasElementRenderer';

interface CanvasStageProps {
  doc: ProjectDocument;
  viewport: DeviceViewport;
  zoom: number;
  previewMode: boolean;
  selection: SelectionTarget;
  canUndo: boolean;
  canRedo: boolean;
  onChangeViewport: (vp: DeviceViewport) => void;
  onChangeZoom: (z: number) => void;
  onTogglePreview: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onSelectTarget: (target: SelectionTarget) => void;
  onMoveSection: (sectionId: string, dir: -1 | 1) => void;
  onDuplicateSection: (sectionId: string) => void;
  onDeleteSection: (sectionId: string) => void;
  onMoveElement: (sectionId: string, elementId: string, dir: -1 | 1) => void;
  onDeleteElement: (sectionId: string, elementId: string) => void;
  onQuickAddSection: () => void;
  onOpenProjectModal: () => void;
  onOpenAiModal: () => void;
  onClearAll: () => void;
}

const BackgroundLayers: React.FC<{ bg: BackgroundConfig; borderRadius?: number }> = ({
  bg,
  borderRadius = 0,
}) => {
  const baseStyle = getBaseBackgroundStyle(bg);
  const patternStyle = getPatternLayerStyle(bg);

  return (
    <div
      className="absolute inset-0 pointer-events-none overflow-hidden"
      style={{ borderRadius: borderRadius ? `${borderRadius}px` : undefined }}
    >
      <div className="absolute inset-0" style={baseStyle} />
      {bg.image && (
        <>
          <div className="absolute inset-0" style={getImageLayerStyle(bg.image)} />
          {bg.image.overlayOpacity > 0 && (
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: bg.image.overlayColor,
                opacity: bg.image.overlayOpacity,
              }}
            />
          )}
        </>
      )}
      {patternStyle && <div className="absolute inset-0" style={patternStyle} />}
    </div>
  );
};

const SectionDividerSvg: React.FC<{ kind: DividerKind; position: 'top' | 'bottom'; color: string }> = ({
  kind,
  position,
  color,
}) => {
  if (kind === 'none') return null;
  const flip = position === 'top' ? 'rotate(180deg)' : undefined;

  let path = '';
  if (kind === 'wave') {
    path = 'M0,24 C240,64 480,-8 720,28 C960,64 1200,12 1440,36 L1440,64 L0,64 Z';
  } else if (kind === 'diagonal') {
    path = 'M0,56 L1440,8 L1440,64 L0,64 Z';
  } else if (kind === 'curve') {
    path = 'M0,12 Q720,76 1440,12 L1440,64 L0,64 Z';
  }

  return (
    <div
      className={`absolute left-0 right-0 pointer-events-none overflow-hidden leading-none z-10 ${
        position === 'top' ? '-top-px' : '-bottom-px'
      }`}
      style={{ transform: flip }}
    >
      <svg viewBox="0 0 1440 64" preserveAspectRatio="none" className="w-full h-7 md:h-9 block">
        <path d={path} fill={color} />
      </svg>
    </div>
  );
};

export const CanvasStage: React.FC<CanvasStageProps> = ({
  doc,
  viewport,
  zoom,
  previewMode,
  selection,
  canUndo,
  canRedo,
  onChangeViewport,
  onChangeZoom,
  onTogglePreview,
  onUndo,
  onRedo,
  onSelectTarget,
  onMoveSection,
  onDuplicateSection,
  onDeleteSection,
  onMoveElement,
  onDeleteElement,
  onQuickAddSection,
  onOpenProjectModal,
  onOpenAiModal,
  onClearAll,
}) => {
  const [toolMode, setToolMode] = useState<'select' | 'pan'>('select');
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const frameInnerRef = useRef<HTMLDivElement>(null);
  const hasInitialFitRef = useRef(false);
  const [stageWidth, setStageWidth] = useState(720);
  const [frameHeight, setFrameHeight] = useState(900);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const frameWidth = viewport === 'desktop' ? 1160 : viewport === 'tablet' ? 768 : 390;

  const computeFitZoom = (vp: DeviceViewport, availW: number) => {
    const targetW = vp === 'desktop' ? 1160 : vp === 'tablet' ? 768 : 390;
    const usable = Math.max(240, availW - 64);
    const ratio = Math.floor((usable / targetW) * 100);
    return Math.max(35, Math.min(100, ratio));
  };

  useEffect(() => {
    const el = scrollAreaRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && w > 0) {
        setStageWidth(w);
        if (!hasInitialFitRef.current) {
          hasInitialFitRef.current = true;
          onChangeZoom(computeFitZoom(viewport, w));
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = frameInnerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const h = entries[0]?.contentRect.height;
      if (h && h > 0) setFrameHeight(h);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (hasInitialFitRef.current) {
      const id = requestAnimationFrame(() => {
        const w = scrollAreaRef.current?.clientWidth ?? stageWidth;
        onChangeZoom(computeFitZoom(viewport, w));
      });
      return () => cancelAnimationFrame(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewport, previewMode]);

  const contentMaxWidthClass = (w: SectionBlock['contentWidth']) => {
    if (viewport === 'mobile') return 'w-full';
    switch (w) {
      case 'narrow':
        return 'max-w-xl mx-auto w-full';
      case 'medium':
        return 'max-w-4xl mx-auto w-full';
      case 'wide':
        return 'max-w-6xl mx-auto w-full';
      case 'full':
        return 'w-full';
    }
  };

  const gridClass = (layout: SectionBlock['layout']) => {
    if (viewport === 'mobile') return 'grid grid-cols-1';
    switch (layout) {
      case 'stack':
      case 'mobile-frame':
        return 'grid grid-cols-1';
      case 'grid-2':
        return 'grid grid-cols-1 md:grid-cols-2';
      case 'grid-3':
        return viewport === 'tablet' ? 'grid grid-cols-2' : 'grid grid-cols-3';
      case 'grid-4':
        return viewport === 'tablet' ? 'grid grid-cols-2' : 'grid grid-cols-4';
      case 'split-left':
      case 'split-right':
        return 'grid grid-cols-1 md:grid-cols-2 items-center';
      case 'bento':
        return viewport === 'tablet' ? 'grid grid-cols-2' : 'grid grid-cols-3';
    }
  };

  const sectionContainerStyle = (sec: SectionBlock): React.CSSProperties => {
    const c = doc.theme.colors;
    const base: React.CSSProperties = {
      borderRadius: `${sec.cardRadius}px`,
      padding: `${sec.paddingY}px ${viewport === 'mobile' ? Math.min(20, sec.paddingX) : sec.paddingX}px`,
    };
    switch (sec.surfaceStyle) {
      case 'transparent':
        return base;
      case 'card':
        return {
          ...base,
          backgroundColor: c.surface,
          boxShadow: '0 12px 34px -10px rgba(15, 23, 42, 0.12)',
          border: `1px solid ${c.border}`,
        };
      case 'glass':
        return {
          ...base,
          backgroundColor: doc.theme.darkSurface ? 'rgba(15, 23, 42, 0.58)' : 'rgba(255, 255, 255, 0.62)',
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
          border: doc.theme.darkSurface
            ? '1px solid rgba(148, 163, 184, 0.25)'
            : '1px solid rgba(255, 255, 255, 0.72)',
          boxShadow: '0 14px 36px -12px rgba(15, 23, 42, 0.14)',
        };
      case 'tonal':
        return {
          ...base,
          backgroundColor: c.surfaceContainer,
        };
      case 'bordered':
        return {
          ...base,
          border: `1.5px solid ${c.border}`,
        };
    }
  };

  const resetView = () => {
    setPanOffset({ x: 0, y: 0 });
    onChangeZoom(computeFitZoom(viewport, stageWidth));
  };

  const effectiveElements = useMemo(() => doc.sections, [doc.sections]);

  return (
    <main
      className={`flex-1 relative overflow-hidden bg-slate-100/90 flex flex-col ${
        toolMode === 'pan' ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
      onMouseDown={(e) => {
        if (toolMode !== 'pan') return;
        dragRef.current = {
          active: true,
          startX: e.clientX,
          startY: e.clientY,
          origX: panOffset.x,
          origY: panOffset.y,
        };
      }}
      onMouseMove={(e) => {
        if (!dragRef.current.active) return;
        setPanOffset({
          x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
          y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
        });
      }}
      onMouseUp={() => {
        dragRef.current.active = false;
      }}
      onMouseLeave={() => {
        dragRef.current.active = false;
      }}
    >
      {/* キャンバスの背景ドット */}
      <div
        className="absolute inset-0 pointer-events-none opacity-45"
        style={{
          backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      {/* 上部フローティングツールバー */}
      <div className="relative z-20 flex flex-wrap items-center justify-center gap-2.5 pt-3 px-4 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-1 bg-white/95 backdrop-blur-md border border-slate-200 rounded-full p-1 shadow-sm">
          <button
            type="button"
            title="選択ツール"
            onClick={() => setToolMode('select')}
            className={`p-2 rounded-full transition-colors ${
              toolMode === 'select' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <MousePointer2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="手のひら（パン移動）"
            onClick={() => setToolMode('pan')}
            className={`p-2 rounded-full transition-colors ${
              toolMode === 'pan' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Hand className="w-4 h-4" />
          </button>
        </div>

        <div className="pointer-events-auto flex items-center gap-1 bg-white/95 backdrop-blur-md border border-slate-200 rounded-full p-1 shadow-sm">
          <button
            type="button"
            title="セクションを追加"
            onClick={onQuickAddSection}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            <Plus className="w-3.5 h-3.5" />
            セクション追加
          </button>
          <button
            type="button"
            title={previewMode ? '編集モードへ戻る' : 'プレビュー再生'}
            onClick={onTogglePreview}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              previewMode ? 'bg-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            {previewMode ? <Square className="w-3 h-3" /> : <Play className="w-3.5 h-3.5" />}
            {previewMode ? '編集中へ' : 'プレビュー'}
          </button>
        </div>

        <div className="pointer-events-auto flex items-center gap-1 bg-white/95 backdrop-blur-md border border-slate-200 rounded-full p-1 shadow-sm">
          <button
            type="button"
            title="元に戻す (Ctrl+Z)"
            onClick={onUndo}
            disabled={!canUndo}
            className="p-2 rounded-full text-slate-600 hover:bg-slate-100 disabled:opacity-35"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="やり直す (Ctrl+Y)"
            onClick={onRedo}
            disabled={!canRedo}
            className="p-2 rounded-full text-slate-600 hover:bg-slate-100 disabled:opacity-35"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="プロジェクト保存 / 読込"
            onClick={onOpenProjectModal}
            className="p-2 rounded-full text-slate-600 hover:bg-slate-100"
          >
            <FolderOpen className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="セクションを全消去"
            onClick={onClearAll}
            className="p-2 rounded-full text-slate-600 hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* デバイス切替 */}
        <div className="pointer-events-auto flex items-center gap-1 bg-white/95 backdrop-blur-md border border-slate-200 rounded-full p-1 shadow-sm">
          <button
            type="button"
            title="デスクトップ (1160px)"
            onClick={() => onChangeViewport('desktop')}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
              viewport === 'desktop' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">PC</span>
          </button>
          <button
            type="button"
            title="タブレット (768px)"
            onClick={() => onChangeViewport('tablet')}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
              viewport === 'tablet' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Tablet className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tab</span>
          </button>
          <button
            type="button"
            title="モバイル (390px)"
            onClick={() => onChangeViewport('mobile')}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
              viewport === 'mobile' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Mobile</span>
          </button>
        </div>
      </div>

      {/* スクロール可能なキャンバスエリア */}
      <div
        ref={scrollAreaRef}
        className="flex-1 overflow-auto p-6"
        onClick={() => {
          if (!previewMode && toolMode === 'select') {
            onSelectTarget({ type: 'page' });
          }
        }}
      >
        <div
          style={{
            width: `${Math.round(frameWidth * (zoom / 100))}px`,
            height: `${Math.round(frameHeight * (zoom / 100)) + 80}px`,
            transform: `translate(${panOffset.x}px, ${panOffset.y}px)`,
          }}
          className="relative mx-auto shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <div
            ref={frameInnerRef}
            style={{
              width: `${frameWidth}px`,
              transform: `scale(${zoom / 100})`,
              transformOrigin: 'top left',
            }}
            className="transition-[width] duration-200"
          >
          {/* ページタイトルバー */}
          {!previewMode && (
            <div className="flex items-center justify-between mb-2.5 px-1">
              <button
                type="button"
                onClick={() => onSelectTarget({ type: 'page' })}
                className={`inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full border transition-colors ${
                  selection.type === 'page'
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white/90 text-slate-700 border-slate-200 hover:border-indigo-400'
                }`}
              >
                <span>{doc.title}</span>
                <span className="opacity-75 font-mono text-[10px]">{frameWidth}px</span>
              </button>
              <span className="text-[11px] text-slate-500">
                クリックでページ全体背景／各セクション・部品を編集
              </span>
            </div>
          )}

          {/* 実ページフレーム */}
          <div
            className={`relative overflow-hidden shadow-2xl ${
              viewport === 'mobile'
                ? 'rounded-[38px] border-[8px] border-slate-800'
                : 'rounded-2xl border border-slate-300/80'
            }`}
            style={{
              minHeight: '680px',
              color: doc.theme.colors.text,
            }}
          >
            {/* ページ全体背景レイヤー */}
            <BackgroundLayers bg={doc.pageBackground} />

            {/* セクション一覧 */}
            <div className="relative z-10 flex flex-col">
              {effectiveElements.length === 0 ? (
                <div className="py-36 px-8 text-center space-y-4">
                  <div className="text-lg font-bold text-slate-700">キャンバスが空です</div>
                  <p className="text-sm text-slate-500 max-w-md mx-auto">
                    左側のテンプレートやセクション追加ボタン、または「AI に頼む」からページ構成を組み立てられます。
                  </p>
                  <button
                    type="button"
                    onClick={onQuickAddSection}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
                  >
                    <Plus className="w-4 h-4" />
                    最初のセクションを追加
                  </button>
                </div>
              ) : (
                effectiveElements.map((sec, sIdx) => {
                  const isSectionSelected =
                    !previewMode &&
                    selection.type === 'section' &&
                    selection.sectionId === sec.id;

                  const isMobileFrame = sec.layout === 'mobile-frame';
                  const hasCustomBg =
                    sec.background.baseType !== 'transparent' ||
                    sec.background.pattern !== 'none' ||
                    sec.background.image !== null;

                  return (
                    <section
                      key={sec.id}
                      onClick={(e) => {
                        if (previewMode || toolMode === 'pan') return;
                        e.stopPropagation();
                        onSelectTarget({ type: 'section', sectionId: sec.id });
                      }}
                      className={`relative group transition-all ${
                        !previewMode ? 'cursor-pointer' : ''
                      } ${
                        isSectionSelected
                          ? 'ring-2 ring-indigo-500 ring-inset z-10'
                          : !previewMode
                            ? 'hover:ring-1 hover:ring-indigo-300/80 hover:ring-inset'
                            : ''
                      }`}
                    >
                      {/* セクション上端ディバイダー */}
                      <SectionDividerSvg
                        kind={sec.dividerTop}
                        position="top"
                        color={doc.theme.colors.surface}
                      />

                      {/* セクション固有背景 */}
                      {hasCustomBg && <BackgroundLayers bg={sec.background} />}

                      {/* セクション編集バー */}
                      {!previewMode && (
                        <div
                          className={`absolute top-2 right-2 z-30 flex items-center gap-1 bg-white/95 backdrop-blur-sm border border-slate-200 rounded-full px-2 py-1 shadow-sm transition-opacity ${
                            isSectionSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                          }`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="text-[10px] font-semibold text-slate-600 px-1.5 max-w-28 truncate">
                            {sec.name}
                          </span>
                          <button
                            type="button"
                            title="上へ"
                            onClick={() => onMoveSection(sec.id, -1)}
                            disabled={sIdx === 0}
                            className="p-1 rounded-full hover:bg-slate-100 text-slate-600 disabled:opacity-30"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            title="下へ"
                            onClick={() => onMoveSection(sec.id, 1)}
                            disabled={sIdx === effectiveElements.length - 1}
                            className="p-1 rounded-full hover:bg-slate-100 text-slate-600 disabled:opacity-30"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            title="複製"
                            onClick={() => onDuplicateSection(sec.id)}
                            className="p-1 rounded-full hover:bg-slate-100 text-slate-600"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            title="削除"
                            onClick={() => onDeleteSection(sec.id)}
                            className="p-1 rounded-full hover:bg-rose-50 text-slate-600 hover:text-rose-600"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}

                      <div className="relative z-10 px-4 md:px-6 py-3">
                        <div
                          className={`${contentMaxWidthClass(sec.contentWidth)} ${
                            isMobileFrame ? 'max-w-[390px] mx-auto border-[6px] border-slate-800 shadow-2xl' : ''
                          }`}
                          style={sectionContainerStyle(sec)}
                        >
                          <div
                            className={gridClass(sec.layout)}
                            style={{ gap: `${sec.gap}px` }}
                          >
                            {sec.elements.map((el, eIdx) => {
                              const isElSelected =
                                !previewMode &&
                                selection.type === 'element' &&
                                selection.elementId === el.id;

                              const span =
                                viewport === 'mobile'
                                  ? 1
                                  : sec.layout === 'bento' || sec.layout === 'grid-3' || sec.layout === 'grid-4'
                                    ? Math.min(el.style.colSpan ?? 1, sec.layout === 'grid-4' ? 4 : 3)
                                    : sec.layout === 'grid-2'
                                      ? Math.min(el.style.colSpan ?? 1, 2)
                                      : 1;

                              const splitOrder =
                                sec.layout === 'split-right' && viewport !== 'mobile' && eIdx < 2
                                  ? eIdx === 0
                                    ? 'md:order-2'
                                    : 'md:order-1'
                                  : '';

                              return (
                                <div
                                  key={el.id}
                                  style={
                                    span > 1
                                      ? { gridColumn: `span ${span} / span ${span}` }
                                      : undefined
                                  }
                                  onClick={(e) => {
                                    if (previewMode || toolMode === 'pan') return;
                                    e.stopPropagation();
                                    onSelectTarget({
                                      type: 'element',
                                      sectionId: sec.id,
                                      elementId: el.id,
                                    });
                                  }}
                                  className={`relative group/el rounded-xl transition-all ${splitOrder} ${
                                    !previewMode ? 'cursor-pointer' : ''
                                  } ${
                                    isElSelected
                                      ? 'ring-2 ring-indigo-600 ring-offset-2'
                                      : !previewMode
                                        ? 'hover:ring-1 hover:ring-indigo-400/70'
                                        : ''
                                  }`}
                                >
                                  {!previewMode && isElSelected && (
                                    <div
                                      className="absolute -top-3 right-1 z-30 flex items-center gap-0.5 bg-indigo-600 text-white rounded-full px-1.5 py-0.5 shadow-md text-[10px]"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <span className="px-1 font-medium">{el.label}</span>
                                      <button
                                        type="button"
                                        title="前へ"
                                        onClick={() => onMoveElement(sec.id, el.id, -1)}
                                        disabled={eIdx === 0}
                                        className="p-0.5 hover:bg-indigo-500 rounded-full disabled:opacity-40"
                                      >
                                        <ArrowUp className="w-2.5 h-2.5" />
                                      </button>
                                      <button
                                        type="button"
                                        title="後ろへ"
                                        onClick={() => onMoveElement(sec.id, el.id, 1)}
                                        disabled={eIdx === sec.elements.length - 1}
                                        className="p-0.5 hover:bg-indigo-500 rounded-full disabled:opacity-40"
                                      >
                                        <ArrowDown className="w-2.5 h-2.5" />
                                      </button>
                                      <button
                                        type="button"
                                        title="削除"
                                        onClick={() => onDeleteElement(sec.id, el.id)}
                                        className="p-0.5 hover:bg-rose-500 rounded-full"
                                      >
                                        <Trash2 className="w-2.5 h-2.5" />
                                      </button>
                                    </div>
                                  )}

                                  <CanvasElementRenderer
                                    element={el}
                                    theme={doc.theme}
                                    viewport={isMobileFrame ? 'mobile' : viewport}
                                    previewMode={previewMode}
                                  />
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* セクション下端ディバイダー */}
                      <SectionDividerSvg
                        kind={sec.dividerBottom}
                        position="bottom"
                        color={doc.theme.colors.surface}
                      />
                    </section>
                  );
                })
              )}
            </div>
          </div>
          </div>
        </div>
      </div>

      {/* 下部フローティングコントロール */}
      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between pointer-events-none z-20">
        <button
          type="button"
          onClick={onOpenAiModal}
          className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-slate-200 shadow-md text-xs font-semibold text-slate-800 hover:border-indigo-400 hover:text-indigo-700 transition-colors"
        >
          <Sparkles className="w-4 h-4 text-indigo-600" />
          AI に設計を頼む
        </button>

        <div className="pointer-events-auto flex items-center gap-1 bg-white/95 backdrop-blur-md border border-slate-200 rounded-full p-1 shadow-md">
          <button
            type="button"
            title="縮小"
            onClick={() => onChangeZoom(Math.max(40, zoom - 10))}
            className="p-1.5 rounded-full text-slate-600 hover:bg-slate-100"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="表示リセット"
            onClick={resetView}
            className="px-2 text-xs font-mono font-medium text-slate-700 hover:text-indigo-600"
          >
            {zoom}%
          </button>
          <button
            type="button"
            title="拡大"
            onClick={() => onChangeZoom(Math.min(140, zoom + 10))}
            className="p-1.5 rounded-full text-slate-600 hover:bg-slate-100"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="全体を表示"
            onClick={resetView}
            className="p-1.5 rounded-full text-slate-600 hover:bg-slate-100"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </main>
  );
};
