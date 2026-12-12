import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  FileCode2,
  FolderOpen,
  GripVertical,
  Hand,
  Maximize2,
  Monitor,
  MousePointer2,
  Play,
  Plus,
  Redo2,
  Smartphone,
  Square,
  Tablet,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { SECTION_TEMPLATES } from '../data/catalog';
import {
  getBaseBackgroundStyle,
  getImageLayerStyle,
  getPatternLayerStyle,
} from '../data/patterns';
import type {
  BackgroundConfig,
  DeviceViewport,
  DividerKind,
  ElementKind,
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
  leftOpen: boolean;
  rightOpen: boolean;
  modalsOpen: boolean;
  onChangeViewport: (vp: DeviceViewport) => void;
  onChangeZoom: (z: number) => void;
  onTogglePreview: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onSelectTarget: (target: SelectionTarget) => void;
  onOpenPromptTab: () => void;
  onMoveSection: (sectionId: string, dir: -1 | 1) => void;
  onReorderSection: (fromIndex: number, toIndex: number) => void;
  onInsertSectionAt: (index: number, templateId: string) => void;
  onDuplicateSection: (sectionId: string) => void;
  onDeleteSection: (sectionId: string) => void;
  onMoveElement: (sectionId: string, elementId: string, dir: -1 | 1) => void;
  onReorderElement: (sectionId: string, fromIndex: number, toIndex: number) => void;
  onMoveElementAcrossSections: (
    fromSectionId: string,
    fromIndex: number,
    toSectionId: string,
    toIndex: number
  ) => void;
  onDuplicateElement: (sectionId: string, elementId: string) => void;
  onDeleteElement: (sectionId: string, elementId: string) => void;
  onInsertElement: (sectionId: string | null, kind: ElementKind, index?: number) => void;
  onUpdateElementProps: (sectionId: string, elementId: string, partial: Record<string, any>) => void;
  onOpenProjectModal: () => void;
}

function buildSectionClipPath(top: DividerKind, bottom: DividerKind): string {
  let path = '';
  switch (top) {
    case 'wave':
      path += 'M 0 0.06 C 0.25 0.01, 0.5 0.11, 0.75 0.05 C 0.88 0.02, 0.95 0.04, 1 0.06 ';
      break;
    case 'diagonal':
      path += 'M 0 0.09 L 1 0.01 ';
      break;
    case 'curve':
      path += 'M 0 0.08 Q 0.5 0.0, 1 0.08 ';
      break;
    default:
      path += 'M 0 0 L 1 0 ';
      break;
  }

  switch (bottom) {
    case 'wave':
      path += 'L 1 0.94 C 0.83 0.89, 0.67 0.99, 0.5 0.94 C 0.33 0.89, 0.17 0.99, 0 0.94 Z';
      break;
    case 'diagonal':
      path += 'L 1 0.91 L 0 0.99 Z';
      break;
    case 'curve':
      path += 'L 1 0.92 Q 0.5 1.0, 0 0.92 Z';
      break;
    default:
      path += 'L 1 1 L 0 1 Z';
      break;
  }
  return path;
}

const BackgroundLayers: React.FC<{
  bg: BackgroundConfig;
  borderRadius?: number;
  clipPathId?: string;
}> = ({ bg, borderRadius = 0, clipPathId }) => {
  const baseStyle = getBaseBackgroundStyle(bg);
  const patternStyle = getPatternLayerStyle(bg);

  return (
    <div
      className="absolute inset-0 pointer-events-none overflow-hidden"
      style={{
        borderRadius: borderRadius ? `${borderRadius}px` : undefined,
        clipPath: clipPathId ? `url(#${clipPathId})` : undefined,
        WebkitClipPath: clipPathId ? `url(#${clipPathId})` : undefined,
      }}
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

export const CanvasStage: React.FC<CanvasStageProps> = ({
  doc,
  viewport,
  zoom,
  previewMode,
  selection,
  canUndo,
  canRedo,
  leftOpen,
  rightOpen,
  modalsOpen,
  onChangeViewport,
  onChangeZoom,
  onTogglePreview,
  onUndo,
  onRedo,
  onSelectTarget,
  onOpenPromptTab,
  onMoveSection,
  onReorderSection,
  onInsertSectionAt,
  onDuplicateSection,
  onDeleteSection,
  onMoveElement,
  onReorderElement,
  onMoveElementAcrossSections,
  onDuplicateElement,
  onDeleteElement,
  onInsertElement,
  onUpdateElementProps,
  onOpenProjectModal,
}) => {
  const [toolMode, setToolMode] = useState<'select' | 'pan'>('select');
  const [spacePressed, setSpacePressed] = useState(false);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const frameInnerRef = useRef<HTMLDivElement>(null);
  const manualZoomRef = useRef(false);
  const [stageWidth, setStageWidth] = useState(760);
  const [frameHeight, setFrameHeight] = useState(900);

  // インラインセクション挿入ポップオーバー
  const [insertMenuIndex, setInsertMenuIndex] = useState<number | null>(null);
  // ドラッグ＆ドロップ用状態
  const [dropSectionIndex, setDropSectionIndex] = useState<number | null>(null);
  const [dropElementTarget, setDropElementTarget] = useState<{
    sectionId: string;
    index: number;
  } | null>(null);

  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  // プレビューモードではパン・ドラッグ横取りを完全無効化
  const isPanActive = !previewMode && (toolMode === 'pan' || spacePressed);
  const frameWidth = viewport === 'desktop' ? 1160 : viewport === 'tablet' ? 768 : 390;

  const computeFitZoom = useCallback((vp: DeviceViewport, availW: number) => {
    const targetW = vp === 'desktop' ? 1160 : vp === 'tablet' ? 768 : 390;
    const usable = Math.max(260, availW - 56);
    const ratio = Math.floor((usable / targetW) * 100);
    return Math.max(35, Math.min(100, ratio));
  }, []);

  useEffect(() => {
    const el = scrollAreaRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && w > 0) {
        setStageWidth(w);
        if (!manualZoomRef.current) {
          onChangeZoom(computeFitZoom(viewport, w));
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [computeFitZoom, onChangeZoom, viewport]);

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

  // デバイス切替時は手動ズームをリセットし自動フィットさせる
  useEffect(() => {
    manualZoomRef.current = false;
    setPanOffset({ x: 0, y: 0 });
  }, [viewport]);

  // 画面・パネル開閉・プレビュー切替に追従
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      if (!manualZoomRef.current) {
        const w = scrollAreaRef.current?.clientWidth ?? stageWidth;
        onChangeZoom(computeFitZoom(viewport, w));
      }
    });
    return () => cancelAnimationFrame(id);
  }, [computeFitZoom, leftOpen, onChangeZoom, previewMode, rightOpen, stageWidth, viewport]);

  // Spaceキーによる一時パンモード + ドラッグ終了時のハイライトクリーンアップ
  useEffect(() => {
    const clearDrops = () => {
      setDropSectionIndex(null);
      setDropElementTarget(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (modalsOpen || previewMode) return;
      if (e.isComposing || e.keyCode === 229) return;
      const target = e.target as HTMLElement | null;
      const isEditingText =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;
      if (isEditingText) return;

      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        setSpacePressed(true);
      } else if (e.key === 'Escape' && insertMenuIndex !== null) {
        setInsertMenuIndex(null);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setSpacePressed(false);
        dragRef.current.active = false;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('dragend', clearDrops);
    window.addEventListener('drop', clearDrops);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('dragend', clearDrops);
      window.removeEventListener('drop', clearDrops);
    };
  }, [insertMenuIndex, modalsOpen, previewMode]);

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
      default:
        return 'max-w-6xl mx-auto w-full';
    }
  };

  const gridClass = (layout: SectionBlock['layout']) => {
    if (viewport === 'mobile') return 'grid grid-cols-1';
    switch (layout) {
      case 'stack':
      case 'mobile-frame':
        return 'grid grid-cols-1';
      case 'grid-2':
        return 'grid grid-cols-2';
      case 'split-left':
      case 'split-right':
        return 'grid grid-cols-2 items-center';
      case 'grid-3':
      case 'bento':
        return viewport === 'tablet' ? 'grid grid-cols-2' : 'grid grid-cols-3';
      case 'grid-4':
        return viewport === 'tablet' ? 'grid grid-cols-2' : 'grid grid-cols-4';
      default:
        return 'grid grid-cols-1';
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
          boxShadow: '0 12px 34px -10px rgba(15, 23, 42, 0.1)',
          border: `1px solid ${c.border}`,
        };
      case 'glass':
        return {
          ...base,
          backgroundColor: doc.theme.darkSurface ? 'rgba(15, 23, 42, 0.58)' : 'rgba(255, 255, 255, 0.65)',
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
          border: doc.theme.darkSurface
            ? '1px solid rgba(148, 163, 184, 0.25)'
            : '1px solid rgba(255, 255, 255, 0.72)',
          boxShadow: '0 14px 36px -12px rgba(15, 23, 42, 0.12)',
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
      default:
        return base;
    }
  };

  const resetView = () => {
    manualZoomRef.current = false;
    setPanOffset({ x: 0, y: 0 });
    const w = scrollAreaRef.current?.clientWidth ?? stageWidth;
    onChangeZoom(computeFitZoom(viewport, w));
  };

  const handleSectionDropZoneDragOver = (e: React.DragEvent, index: number) => {
    const types = e.dataTransfer.types;
    if (types.includes('application/x-atelier-section') || types.includes('application/x-atelier-move-section')) {
      e.preventDefault();
      e.dataTransfer.dropEffect = types.includes('application/x-atelier-section') ? 'copy' : 'move';
      setDropSectionIndex(index);
    }
  };

  const handleSectionDropZoneDrop = (e: React.DragEvent, index: number) => {
    const tplId = e.dataTransfer.getData('application/x-atelier-section');
    const moveData = e.dataTransfer.getData('application/x-atelier-move-section');
    setDropSectionIndex(null);

    if (tplId) {
      e.preventDefault();
      e.stopPropagation();
      onInsertSectionAt(index, tplId);
      return;
    }
    if (moveData) {
      e.preventDefault();
      e.stopPropagation();
      try {
        const parsed = JSON.parse(moveData) as { fromIndex: number };
        const targetIndex = parsed.fromIndex < index ? index - 1 : index;
        onReorderSection(parsed.fromIndex, targetIndex);
      } catch {
        // ignore
      }
    }
  };

  const handleSectionBodyDragOver = (e: React.DragEvent, sec: SectionBlock) => {
    const types = e.dataTransfer.types;
    if (
      types.includes('application/x-atelier-element') ||
      types.includes('application/x-atelier-move-element')
    ) {
      e.preventDefault();
      e.stopPropagation();
      setDropElementTarget({ sectionId: sec.id, index: sec.elements.length });
    }
  };

  const handleSectionBodyDrop = (e: React.DragEvent, sec: SectionBlock, targetIndex?: number) => {
    const elKind = e.dataTransfer.getData('application/x-atelier-element') as ElementKind;
    const moveElRaw = e.dataTransfer.getData('application/x-atelier-move-element');
    setDropElementTarget(null);

    if (elKind) {
      e.preventDefault();
      e.stopPropagation();
      onInsertElement(sec.id, elKind, targetIndex);
      return;
    }

    if (moveElRaw) {
      e.preventDefault();
      e.stopPropagation();
      try {
        const parsed = JSON.parse(moveElRaw) as { sectionId: string; fromIndex: number };
        if (parsed.sectionId === sec.id) {
          const dest = typeof targetIndex === 'number' ? targetIndex : sec.elements.length - 1;
          onReorderElement(sec.id, parsed.fromIndex, dest);
        } else {
          const dest = typeof targetIndex === 'number' ? targetIndex : sec.elements.length;
          onMoveElementAcrossSections(parsed.sectionId, parsed.fromIndex, sec.id, dest);
        }
      } catch {
        // ignore
      }
    }
  };

  const effectiveSections = useMemo(() => doc.sections, [doc.sections]);

  const renderInsertSectionBar = (insertIdx: number) => {
    if (previewMode) return null;
    const isDropActive = dropSectionIndex === insertIdx;
    const isMenuOpen = insertMenuIndex === insertIdx;
    const isBottomBar = insertIdx === effectiveSections.length;

    return (
      <div
        key={`insert-${insertIdx}`}
        onDragOver={(e) => handleSectionDropZoneDragOver(e, insertIdx)}
        onDragLeave={() => {
          if (dropSectionIndex === insertIdx) setDropSectionIndex(null);
        }}
        onDrop={(e) => handleSectionDropZoneDrop(e, insertIdx)}
        onClick={(e) => e.stopPropagation()}
        className={`relative z-30 transition-all ${
          isBottomBar
            ? 'py-3 flex items-center justify-center'
            : isDropActive
              ? 'h-6 flex items-center'
              : 'h-0 flex items-center justify-center group/ins'
        }`}
      >
        {!isBottomBar && (
          <div
            className={`w-full transition-opacity ${
              isDropActive
                ? 'h-1 bg-blue-500 rounded-full opacity-100'
                : isMenuOpen
                  ? 'h-px bg-blue-400 opacity-100'
                  : 'h-px bg-blue-400/70 opacity-0 group-hover/ins:opacity-100'
            }`}
          />
        )}
        <button
          type="button"
          title="ここにセクションを追加"
          onClick={(e) => {
            e.stopPropagation();
            setInsertMenuIndex(isMenuOpen ? null : insertIdx);
          }}
          className={`${
            isBottomBar
              ? 'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/95 border border-[#DFDFDA] text-zinc-700 shadow-xs hover:border-blue-500 hover:text-blue-600 transition-all'
              : `absolute left-1/2 -translate-x-1/2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white border border-zinc-200 text-zinc-700 shadow-xs hover:border-blue-500 hover:text-blue-600 transition-all ${
                  isMenuOpen ? 'opacity-100' : 'opacity-0 group-hover/ins:opacity-100'
                }`
          }`}
        >
          <Plus className="w-3 h-3" />
          セクション追加
        </button>

        {isMenuOpen && (
          <div
            data-testid={`insert-section-menu-${insertIdx}`}
            className={`absolute left-1/2 -translate-x-1/2 w-64 bg-white rounded-xl border border-[#E5E5E2] shadow-xl p-2 grid grid-cols-2 gap-1 z-40 ${
              isBottomBar ? 'bottom-11' : 'top-4'
            }`}
          >
            {SECTION_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  onInsertSectionAt(insertIdx, tpl.id);
                  setInsertMenuIndex(null);
                }}
                className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-left hover:bg-zinc-100 text-[11px] font-medium text-zinc-800"
              >
                <span className="material-symbols-rounded text-sm text-zinc-600 shrink-0">
                  {tpl.icon}
                </span>
                <span className="truncate">{tpl.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  const frameBorderRadius = viewport === 'mobile' ? 28 : 16;

  return (
    <main
      className={`flex-1 relative overflow-hidden bg-[#F3F3F1] flex flex-col ${
        isPanActive ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
      onWheel={(e) => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          manualZoomRef.current = true;
          const delta = e.deltaY < 0 ? 6 : -6;
          onChangeZoom(Math.max(35, Math.min(140, zoom + delta)));
        }
      }}
      onMouseDown={(e) => {
        if (!isPanActive) return;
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
      {/* 背景ドット */}
      <div
        className="absolute inset-0 pointer-events-none opacity-65"
        style={{
          backgroundImage: 'radial-gradient(#d4d4cf 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      {/* 上部 1行ツールバー */}
      <header className="relative z-20 flex items-center justify-center px-3 pt-2.5 shrink-0 pointer-events-none">
        <div
          data-testid="studio-toolbar"
          className="pointer-events-auto inline-flex items-center gap-1 bg-white/95 backdrop-blur-md border border-[#E5E5E2] rounded-full px-1.5 py-1 shadow-xs max-w-full overflow-x-auto"
        >
          {/* 編集ツール＆履歴（プレビュー時は非表示にして干渉防止） */}
          {!previewMode && (
            <>
              <div className="flex items-center gap-0.5 pr-1 border-r border-[#E5E5E2] shrink-0">
                <button
                  type="button"
                  title="選択ツール"
                  onClick={() => setToolMode('select')}
                  className={`p-1.5 rounded-full transition-colors ${
                    toolMode === 'select' ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100'
                  }`}
                >
                  <MousePointer2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  title="手のひら移動（Space押下中も移動可）"
                  onClick={() => setToolMode('pan')}
                  className={`p-1.5 rounded-full transition-colors ${
                    toolMode === 'pan' ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100'
                  }`}
                >
                  <Hand className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-0.5 pr-1 border-r border-[#E5E5E2] shrink-0">
                <button
                  type="button"
                  title="元に戻す (Ctrl+Z)"
                  onClick={onUndo}
                  disabled={!canUndo}
                  className="p-1.5 rounded-full text-zinc-600 hover:bg-zinc-100 disabled:opacity-30"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  title="やり直す (Ctrl+Y)"
                  onClick={onRedo}
                  disabled={!canRedo}
                  className="p-1.5 rounded-full text-zinc-600 hover:bg-zinc-100 disabled:opacity-30"
                >
                  <Redo2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          )}

          {/* デバイス切替 */}
          <div className="flex items-center gap-0.5 pr-1 border-r border-[#E5E5E2] shrink-0">
            <button
              type="button"
              title="デスクトップ (1160px)"
              onClick={() => onChangeViewport('desktop')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                viewport === 'desktop' ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>PC</span>
            </button>
            <button
              type="button"
              title="タブレット (768px)"
              onClick={() => onChangeViewport('tablet')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                viewport === 'tablet' ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              <Tablet className="w-3.5 h-3.5" />
              <span>Tab</span>
            </button>
            <button
              type="button"
              title="モバイル (390px)"
              onClick={() => onChangeViewport('mobile')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                viewport === 'mobile' ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
          </div>

          {/* 操作アクション */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              title="保存・読み込み・初期化"
              onClick={onOpenProjectModal}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium text-zinc-700 hover:bg-zinc-100 whitespace-nowrap"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              <span>保存</span>
            </button>
            <button
              type="button"
              title={previewMode ? '編集モードへ戻る (Esc)' : '実際の動作をプレビュー'}
              onClick={onTogglePreview}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                previewMode ? 'bg-zinc-900 text-white' : 'text-zinc-700 hover:bg-zinc-100'
              }`}
            >
              {previewMode ? <Square className="w-3 h-3" /> : <Play className="w-3.5 h-3.5" />}
              <span>{previewMode ? '編集中へ' : 'プレビュー'}</span>
            </button>
            {!previewMode && (
              <button
                type="button"
                title="作ったデザインから AI 向けプロンプトを作成"
                onClick={onOpenPromptTab}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-zinc-900 text-white hover:bg-zinc-800 transition-colors whitespace-nowrap"
              >
                <FileCode2 className="w-3.5 h-3.5" />
                <span>プロンプト</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* スクロール可能なキャンバスエリア */}
      <div
        ref={scrollAreaRef}
        className="flex-1 overflow-auto p-6"
        onClick={() => {
          setInsertMenuIndex(null);
          if (!previewMode && !isPanActive) {
            onSelectTarget({ type: 'page' });
          }
        }}
      >
        <div
          style={{
            width: `${Math.round(frameWidth * (zoom / 100))}px`,
            height: `${Math.round(frameHeight * (zoom / 100)) + 84}px`,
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
            {/* 控えめなページ名表示 */}
            {!previewMode && (
              <div className="flex items-center justify-between mb-2 px-1">
                <button
                  type="button"
                  onClick={() => onSelectTarget({ type: 'page' })}
                  className={`inline-flex items-center gap-2 text-xs transition-colors ${
                    selection.type === 'page'
                      ? 'text-zinc-900 font-semibold'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  <span>{doc.title}</span>
                  <span className="font-mono text-[11px] text-zinc-400">{frameWidth}px</span>
                </button>
              </div>
            )}

            {/* 実ページフレーム（ポップオーバー切り取りを防ぐため本体は overflow-visible） */}
            <div
              onDragOver={(e) => {
                if (effectiveSections.length === 0) {
                  handleSectionDropZoneDragOver(e, 0);
                }
              }}
              onDrop={(e) => {
                if (effectiveSections.length === 0) {
                  handleSectionDropZoneDrop(e, 0);
                }
              }}
              className={`relative shadow-xl ${
                viewport === 'mobile'
                  ? 'rounded-[36px] border-[8px] border-zinc-800'
                  : 'rounded-2xl border border-[#DFDFDA]'
              }`}
              style={{
                minHeight: '680px',
                color: doc.theme.colors.text,
              }}
            >
              {/* ページ全体背景レイヤー（ここで角丸クリップ） */}
              <BackgroundLayers bg={doc.pageBackground} borderRadius={frameBorderRadius} />

              {/* セクション一覧 */}
              <div className="relative z-10 flex flex-col">
                {effectiveSections.length === 0 ? (
                  <div className="py-36 px-8 text-center space-y-4">
                    <div className="text-lg font-bold text-zinc-800">キャンバスが空です</div>
                    <p className="text-sm text-zinc-500 max-w-md mx-auto">
                      左パネルからセクションやテンプレートを追加するか、下のボタンから構成を始められます。
                    </p>
                    <button
                      type="button"
                      onClick={() => onInsertSectionAt(0, 'sec-hero')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800"
                    >
                      <Plus className="w-4 h-4" />
                      トップ画面を追加
                    </button>
                  </div>
                ) : (
                  <>
                    {effectiveSections.map((sec, sIdx) => {
                      const isSectionSelected =
                        !previewMode &&
                        selection.type === 'section' &&
                        selection.sectionId === sec.id;

                      const isMobileFrame = sec.layout === 'mobile-frame';
                      const hasCustomBg =
                        sec.background.baseType !== 'transparent' ||
                        sec.background.pattern !== 'none' ||
                        sec.background.image !== null;

                      const hasClipShape = sec.dividerTop !== 'none' || sec.dividerBottom !== 'none';
                      const clipId = `sec-clip-${sec.id}`;

                      return (
                        <React.Fragment key={sec.id}>
                          {renderInsertSectionBar(sIdx)}
                          <section
                            onDragOver={(e) => handleSectionBodyDragOver(e, sec)}
                            onDragLeave={(e) => {
                              if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                                if (dropElementTarget?.sectionId === sec.id) {
                                  setDropElementTarget(null);
                                }
                              }
                            }}
                            onDrop={(e) => handleSectionBodyDrop(e, sec)}
                            onClick={(e) => {
                              if (previewMode || isPanActive) return;
                              e.stopPropagation();
                              setInsertMenuIndex(null);
                              onSelectTarget({ type: 'section', sectionId: sec.id });
                            }}
                            className={`relative group transition-all ${
                              !previewMode ? 'cursor-pointer' : ''
                            } ${
                              isSectionSelected
                                ? 'ring-2 ring-blue-500 ring-inset z-10'
                                : !previewMode
                                  ? 'hover:ring-1 hover:ring-blue-400/60 hover:ring-inset'
                                  : ''
                            }`}
                          >
                            {/* ディバイダー用の透過 SVG クリップパス（背景画像・模様を単色塗り潰ししない） */}
                            {hasCustomBg && hasClipShape && (
                              <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
                                <defs>
                                  <clipPath id={clipId} clipPathUnits="objectBoundingBox">
                                    <path d={buildSectionClipPath(sec.dividerTop, sec.dividerBottom)} />
                                  </clipPath>
                                </defs>
                              </svg>
                            )}

                            {/* セクション固有背景 */}
                            {hasCustomBg && (
                              <BackgroundLayers
                                bg={sec.background}
                                clipPathId={hasClipShape ? clipId : undefined}
                              />
                            )}

                            {/* セクション編集バー */}
                            {!previewMode && (
                              <div
                                draggable
                                onDragStart={(e) => {
                                  e.stopPropagation();
                                  e.dataTransfer.setData(
                                    'application/x-atelier-move-section',
                                    JSON.stringify({ fromIndex: sIdx })
                                  );
                                  e.dataTransfer.effectAllowed = 'move';
                                }}
                                className={`absolute top-2 right-2 z-30 flex items-center gap-0.5 bg-white/95 backdrop-blur-sm border border-[#E5E5E2] rounded-full px-1.5 py-0.5 shadow-xs transition-opacity ${
                                  isSectionSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                                }`}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <span
                                  className="p-0.5 text-zinc-400 cursor-grab active:cursor-grabbing"
                                  title="ドラッグでセクションを並べ替え"
                                >
                                  <GripVertical className="w-3 h-3" />
                                </span>
                                <span className="text-[10px] font-semibold text-zinc-700 px-1 max-w-28 truncate">
                                  {sec.name}
                                </span>
                                <button
                                  type="button"
                                  title="上へ"
                                  onClick={() => onMoveSection(sec.id, -1)}
                                  disabled={sIdx === 0}
                                  className="p-1 rounded-full hover:bg-zinc-100 text-zinc-600 disabled:opacity-30"
                                >
                                  <ArrowUp className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  title="下へ"
                                  onClick={() => onMoveSection(sec.id, 1)}
                                  disabled={sIdx === effectiveSections.length - 1}
                                  className="p-1 rounded-full hover:bg-zinc-100 text-zinc-600 disabled:opacity-30"
                                >
                                  <ArrowDown className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  title="複製"
                                  onClick={() => onDuplicateSection(sec.id)}
                                  className="p-1 rounded-full hover:bg-zinc-100 text-zinc-600"
                                >
                                  <Copy className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  title="削除"
                                  onClick={() => onDeleteSection(sec.id)}
                                  className="p-1 rounded-full hover:bg-rose-50 text-zinc-600 hover:text-rose-600"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            )}

                            <div className={`relative z-10 ${viewport === 'mobile' ? 'px-3 py-2' : 'px-6 py-3'}`}>
                              <div
                                className={`${contentMaxWidthClass(sec.contentWidth)} ${
                                  isMobileFrame
                                    ? 'max-w-[390px] mx-auto border-[6px] border-zinc-800 shadow-2xl'
                                    : ''
                                }`}
                                style={sectionContainerStyle(sec)}
                              >
                                <div className={gridClass(sec.layout)} style={{ gap: `${sec.gap}px` }}>
                                  {sec.elements.map((el, eIdx) => {
                                    const isElSelected =
                                      !previewMode &&
                                      selection.type === 'element' &&
                                      selection.elementId === el.id;

                                    const isDropTargetEl =
                                      dropElementTarget?.sectionId === sec.id &&
                                      dropElementTarget.index === eIdx;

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
                                          ? 'order-2'
                                          : 'order-1'
                                        : '';

                                    return (
                                      <div
                                        key={el.id}
                                        onDragOver={(e) => {
                                          if (
                                            e.dataTransfer.types.includes('application/x-atelier-element') ||
                                            e.dataTransfer.types.includes('application/x-atelier-move-element')
                                          ) {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setDropElementTarget({ sectionId: sec.id, index: eIdx });
                                          }
                                        }}
                                        onDragLeave={(e) => {
                                          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                                            if (
                                              dropElementTarget?.sectionId === sec.id &&
                                              dropElementTarget.index === eIdx
                                            ) {
                                              setDropElementTarget(null);
                                            }
                                          }
                                        }}
                                        onDrop={(e) => handleSectionBodyDrop(e, sec, eIdx)}
                                        style={
                                          span > 1
                                            ? { gridColumn: `span ${span} / span ${span}` }
                                            : undefined
                                        }
                                        onClick={(e) => {
                                          if (previewMode || isPanActive) return;
                                          e.stopPropagation();
                                          setInsertMenuIndex(null);
                                          onSelectTarget({
                                            type: 'element',
                                            sectionId: sec.id,
                                            elementId: el.id,
                                          });
                                        }}
                                        className={`relative group/el rounded-xl transition-all ${splitOrder} ${
                                          !previewMode ? 'cursor-pointer' : ''
                                        } ${
                                          isDropTargetEl
                                            ? 'ring-2 ring-blue-500 bg-blue-50/20'
                                            : isElSelected
                                              ? 'ring-2 ring-blue-600 ring-offset-2'
                                              : !previewMode
                                                ? 'hover:ring-1 hover:ring-blue-400/60'
                                                : ''
                                        }`}
                                      >
                                        {!previewMode && isElSelected && (
                                          <div
                                            draggable
                                            onDragStart={(e) => {
                                              e.stopPropagation();
                                              e.dataTransfer.setData(
                                                'application/x-atelier-move-element',
                                                JSON.stringify({ sectionId: sec.id, fromIndex: eIdx })
                                              );
                                              e.dataTransfer.effectAllowed = 'move';
                                            }}
                                            className="absolute -top-3.5 right-1 z-30 flex items-center gap-0.5 bg-blue-600 text-white rounded-full px-1.5 py-0.5 shadow-md text-[10px]"
                                            onClick={(e) => e.stopPropagation()}
                                          >
                                            <span
                                              className="p-0.5 cursor-grab active:cursor-grabbing opacity-80 hover:opacity-100"
                                              title="ドラッグで並べ替え・別セクションへ移動"
                                            >
                                              <GripVertical className="w-2.5 h-2.5" />
                                            </span>
                                            <span className="px-0.5 font-medium">{el.label}</span>
                                            <button
                                              type="button"
                                              title="前へ"
                                              onClick={() => onMoveElement(sec.id, el.id, -1)}
                                              disabled={eIdx === 0}
                                              className="p-0.5 hover:bg-blue-500 rounded-full disabled:opacity-40"
                                            >
                                              <ArrowUp className="w-2.5 h-2.5" />
                                            </button>
                                            <button
                                              type="button"
                                              title="後ろへ"
                                              onClick={() => onMoveElement(sec.id, el.id, 1)}
                                              disabled={eIdx === sec.elements.length - 1}
                                              className="p-0.5 hover:bg-blue-500 rounded-full disabled:opacity-40"
                                            >
                                              <ArrowDown className="w-2.5 h-2.5" />
                                            </button>
                                            <button
                                              type="button"
                                              title="複製 (Ctrl+D)"
                                              onClick={() => onDuplicateElement(sec.id, el.id)}
                                              className="p-0.5 hover:bg-blue-500 rounded-full"
                                            >
                                              <Copy className="w-2.5 h-2.5" />
                                            </button>
                                            <button
                                              type="button"
                                              title="削除 (Delete)"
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
                                          onUpdateProps={
                                            previewMode
                                              ? undefined
                                              : (partial) => onUpdateElementProps(sec.id, el.id, partial)
                                          }
                                        />
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          </section>
                        </React.Fragment>
                      );
                    })}
                    {renderInsertSectionBar(effectiveSections.length)}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 右下ズームコントロール */}
      <div className="absolute bottom-4 right-4 flex items-center gap-1 bg-white/95 backdrop-blur-md border border-[#E5E5E2] rounded-full p-1 shadow-sm z-20">
        <button
          type="button"
          title="縮小"
          onClick={() => {
            manualZoomRef.current = true;
            onChangeZoom(Math.max(35, zoom - 10));
          }}
          className="p-1.5 rounded-full text-zinc-600 hover:bg-zinc-100"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          title="画面幅に合わせる"
          onClick={resetView}
          className="px-2 text-xs font-mono font-medium text-zinc-700 hover:text-zinc-950"
        >
          {zoom}%
        </button>
        <button
          type="button"
          title="拡大"
          onClick={() => {
            manualZoomRef.current = true;
            onChangeZoom(Math.min(140, zoom + 10));
          }}
          className="p-1.5 rounded-full text-zinc-600 hover:bg-zinc-100"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          title="全体表示にリセット"
          onClick={resetView}
          className="p-1.5 rounded-full text-zinc-600 hover:bg-zinc-100"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </main>
  );
};
