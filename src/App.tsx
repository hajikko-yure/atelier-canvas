import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { AiModal } from './components/AiModal';
import { CanvasStage } from './components/CanvasStage';
import { LeftDrawer, type LeftTabId } from './components/LeftDrawer';
import { ProjectModal } from './components/ProjectModal';
import { RightPanel } from './components/RightPanel';
import { SECTION_TEMPLATES, createElement, nextId } from './data/catalog';
import { STARTER_TEMPLATES } from './data/starters';
import type {
  AiSettings,
  CanvasElement,
  DeviceViewport,
  ElementKind,
  ProjectDocument,
  SectionBlock,
  SelectionTarget,
  ThemeConfig,
} from './types/studio';
import { loadAiSettings, saveAiSettings } from './utils/aiClient';
import { loadProjectFromStorage, saveProjectToStorage } from './utils/storage';

const MAX_HISTORY = 40;
const MERGE_WINDOW_MS = 1200;

interface HistoryState {
  past: ProjectDocument[];
  present: ProjectDocument;
  future: ProjectDocument[];
  lastMergeKey?: string;
  lastCommitAt?: number;
}

type HistoryAction =
  | {
      type: 'commit';
      updater: ProjectDocument | ((prev: ProjectDocument) => ProjectDocument);
      mergeKey?: string;
    }
  | { type: 'undo' }
  | { type: 'redo' };

function historyReducer(state: HistoryState, action: HistoryAction): HistoryState {
  switch (action.type) {
    case 'commit': {
      const next =
        typeof action.updater === 'function' ? action.updater(state.present) : action.updater;
      if (next === state.present) return state;
      const now = Date.now();
      const stamped: ProjectDocument = { ...next, updatedAt: new Date(now).toISOString() };

      const canMerge =
        Boolean(action.mergeKey) &&
        action.mergeKey === state.lastMergeKey &&
        typeof state.lastCommitAt === 'number' &&
        now - state.lastCommitAt < MERGE_WINDOW_MS;

      if (canMerge) {
        return {
          ...state,
          present: stamped,
          future: [],
          lastCommitAt: now,
        };
      }

      return {
        past: [...state.past.slice(-(MAX_HISTORY - 1)), state.present],
        present: stamped,
        future: [],
        lastMergeKey: action.mergeKey,
        lastCommitAt: now,
      };
    }
    case 'undo': {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      return {
        past: state.past.slice(0, -1),
        present: previous,
        future: [state.present, ...state.future],
        lastMergeKey: undefined,
        lastCommitAt: undefined,
      };
    }
    case 'redo': {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      return {
        past: [...state.past, state.present],
        present: next,
        future: state.future.slice(1),
        lastMergeKey: undefined,
        lastCommitAt: undefined,
      };
    }
  }
}

interface ToastState {
  id: number;
  message: string;
  withUndo?: boolean;
}

export function App() {
  const [history, dispatch] = useReducer(historyReducer, undefined, () => ({
    past: [],
    present: loadProjectFromStorage(),
    future: [],
  }));
  const doc = history.present;

  const [isCompactScreen, setIsCompactScreen] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 1024
  );
  const [leftTab, setLeftTab] = useState<LeftTabId>('components');
  const [leftOpen, setLeftOpen] = useState(
    () => typeof window === 'undefined' || window.innerWidth >= 1024
  );
  const [rightTab, setRightTab] = useState<'edit' | 'prompt'>('edit');
  const [rightOpen, setRightOpen] = useState(
    () => typeof window === 'undefined' || window.innerWidth >= 1024
  );

  const [viewport, setViewport] = useState<DeviceViewport>('desktop');
  const [zoom, setZoom] = useState(65);
  const [previewMode, setPreviewMode] = useState(false);
  const [selection, setSelection] = useState<SelectionTarget>({ type: 'page' });

  const [aiSettings, setAiSettings] = useState<AiSettings>(() => loadAiSettings());
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);

  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const storageWarnedRef = useRef(false);

  useEffect(() => {
    const onResize = () => {
      const compact = window.innerWidth < 1024;
      setIsCompactScreen((prev) => {
        if (prev !== compact) {
          if (compact) {
            setLeftOpen(false);
            setRightOpen(false);
          }
          return compact;
        }
        return prev;
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const showToast = useCallback((message: string, withUndo = false) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message, withUndo });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3500);
  }, []);

  useEffect(() => {
    const ok = saveProjectToStorage(doc);
    if (!ok && !storageWarnedRef.current) {
      storageWarnedRef.current = true;
      showToast('保存容量の上限に近づいています。JSON ファイルとして書き出すと安心です。');
    } else if (ok) {
      storageWarnedRef.current = false;
    }
  }, [doc, showToast]);

  // Undo / Redo / インポート等で選択先が存在しなくなった場合に自動で安全な対象へ戻す
  useEffect(() => {
    if (selection.type === 'page') return;
    const sec = doc.sections.find((s) => s.id === selection.sectionId);
    if (!sec) {
      setSelection({ type: 'page' });
      return;
    }
    if (selection.type === 'element') {
      const el = sec.elements.find((e) => e.id === selection.elementId);
      if (!el) {
        setSelection({ type: 'section', sectionId: sec.id });
      }
    }
  }, [doc, selection]);

  const commitDoc = useCallback(
    (
      updater: ProjectDocument | ((prev: ProjectDocument) => ProjectDocument),
      mergeKey?: string
    ) => {
      dispatch({ type: 'commit', updater, mergeKey });
    },
    []
  );

  const handleUndo = useCallback(() => {
    dispatch({ type: 'undo' });
  }, []);

  const handleRedo = useCallback(() => {
    dispatch({ type: 'redo' });
  }, []);

  const openLeftPanel = useCallback(
    (open: boolean) => {
      setLeftOpen(open);
      if (open && isCompactScreen) {
        setRightOpen(false);
      }
    },
    [isCompactScreen]
  );

  const openRightPanel = useCallback(
    (open: boolean) => {
      setRightOpen(open);
      if (open && isCompactScreen) {
        setLeftOpen(false);
      }
    },
    [isCompactScreen]
  );

  const handleApplyStarter = useCallback(
    (starterId: string) => {
      const found = STARTER_TEMPLATES.find((s) => s.id === starterId);
      if (!found) return;
      commitDoc(found.build());
      setSelection({ type: 'page' });
      if (isCompactScreen) setLeftOpen(false);
      showToast(`テンプレート「${found.name}」を適用しました`, true);
    },
    [commitDoc, isCompactScreen, showToast]
  );

  const handleInsertSectionAt = useCallback(
    (index: number, templateId: string) => {
      const tpl = SECTION_TEMPLATES.find((t) => t.id === templateId) ?? SECTION_TEMPLATES[2];
      const newSec = tpl.build(doc.theme.colors);
      commitDoc((prev) => {
        const nextSections = [...prev.sections];
        const safeIdx = Math.max(0, Math.min(index, nextSections.length));
        nextSections.splice(safeIdx, 0, newSec);
        return { ...prev, sections: nextSections };
      });
      setSelection({ type: 'section', sectionId: newSec.id });
      setRightTab('edit');
      if (!isCompactScreen) setRightOpen(true);
    },
    [commitDoc, doc.theme.colors, isCompactScreen]
  );

  const handleAddSection = useCallback(
    (templateId: string) => {
      const idx =
        selection.type !== 'page'
          ? doc.sections.findIndex((s) => s.id === selection.sectionId)
          : -1;
      const insertIdx = idx >= 0 ? idx + 1 : doc.sections.length;
      handleInsertSectionAt(insertIdx, templateId);
    },
    [doc.sections, handleInsertSectionAt, selection]
  );

  const handleInsertElement = useCallback(
    (sectionId: string | null, kind: ElementKind, index?: number) => {
      const el = createElement(kind);
      const targetSectionId = sectionId || doc.sections[doc.sections.length - 1]?.id;

      if (!targetSectionId) {
        const freshSec = SECTION_TEMPLATES[1].build(doc.theme.colors);
        freshSec.elements = [el];
        commitDoc((prev) => ({ ...prev, sections: [freshSec] }));
        setSelection({ type: 'element', sectionId: freshSec.id, elementId: el.id });
        setRightTab('edit');
        if (!isCompactScreen) setRightOpen(true);
        return;
      }

      commitDoc((prev) => ({
        ...prev,
        sections: prev.sections.map((sec) => {
          if (sec.id !== targetSectionId) return sec;
          const nextElements = [...sec.elements];
          const insertIdx =
            typeof index === 'number'
              ? Math.max(0, Math.min(index, nextElements.length))
              : nextElements.length;
          nextElements.splice(insertIdx, 0, el);
          return { ...sec, elements: nextElements };
        }),
      }));
      setSelection({ type: 'element', sectionId: targetSectionId, elementId: el.id });
      setRightTab('edit');
      if (!isCompactScreen) setRightOpen(true);
    },
    [commitDoc, doc.sections, doc.theme.colors, isCompactScreen]
  );

  const handleAddElement = useCallback(
    (kind: ElementKind) => {
      const targetSectionId = selection.type !== 'page' ? selection.sectionId : null;
      handleInsertElement(targetSectionId, kind);
    },
    [handleInsertElement, selection]
  );

  const handleMoveSection = useCallback(
    (sectionId: string, dir: -1 | 1) => {
      commitDoc((prev) => {
        const idx = prev.sections.findIndex((s) => s.id === sectionId);
        const nextIdx = idx + dir;
        if (idx < 0 || nextIdx < 0 || nextIdx >= prev.sections.length) return prev;
        const arr = [...prev.sections];
        const [item] = arr.splice(idx, 1);
        arr.splice(nextIdx, 0, item);
        return { ...prev, sections: arr };
      });
    },
    [commitDoc]
  );

  const handleReorderSection = useCallback(
    (fromIndex: number, toIndex: number) => {
      commitDoc((prev) => {
        if (
          fromIndex < 0 ||
          fromIndex >= prev.sections.length ||
          toIndex < 0 ||
          toIndex >= prev.sections.length ||
          fromIndex === toIndex
        ) {
          return prev;
        }
        const arr = [...prev.sections];
        const [item] = arr.splice(fromIndex, 1);
        arr.splice(toIndex, 0, item);
        return { ...prev, sections: arr };
      });
    },
    [commitDoc]
  );

  const handleDuplicateSection = useCallback(
    (sectionId: string) => {
      const target = doc.sections.find((s) => s.id === sectionId);
      if (!target) return;
      const cloned: SectionBlock = {
        ...JSON.parse(JSON.stringify(target)),
        id: nextId('sec'),
        name: `${target.name} (複製)`,
        elements: target.elements.map((el) => ({
          ...JSON.parse(JSON.stringify(el)),
          id: nextId('el'),
        })),
      };
      commitDoc((prev) => {
        const idx = prev.sections.findIndex((s) => s.id === sectionId);
        const arr = [...prev.sections];
        arr.splice(idx + 1, 0, cloned);
        return { ...prev, sections: arr };
      });
      setSelection({ type: 'section', sectionId: cloned.id });
    },
    [commitDoc, doc.sections]
  );

  const handleDeleteSection = useCallback(
    (sectionId: string) => {
      const target = doc.sections.find((s) => s.id === sectionId);
      commitDoc((prev) => ({
        ...prev,
        sections: prev.sections.filter((s) => s.id !== sectionId),
      }));
      if (selection.type !== 'page' && selection.sectionId === sectionId) {
        setSelection({ type: 'page' });
      }
      if (target) {
        showToast(`セクション「${target.name}」を削除しました`, true);
      }
    },
    [commitDoc, doc.sections, selection, showToast]
  );

  const handleMoveElement = useCallback(
    (sectionId: string, elementId: string, dir: -1 | 1) => {
      commitDoc((prev) => ({
        ...prev,
        sections: prev.sections.map((sec) => {
          if (sec.id !== sectionId) return sec;
          const idx = sec.elements.findIndex((e) => e.id === elementId);
          const nextIdx = idx + dir;
          if (idx < 0 || nextIdx < 0 || nextIdx >= sec.elements.length) return sec;
          const arr = [...sec.elements];
          const [item] = arr.splice(idx, 1);
          arr.splice(nextIdx, 0, item);
          return { ...sec, elements: arr };
        }),
      }));
    },
    [commitDoc]
  );

  const handleReorderElement = useCallback(
    (sectionId: string, fromIndex: number, toIndex: number) => {
      commitDoc((prev) => ({
        ...prev,
        sections: prev.sections.map((sec) => {
          if (sec.id !== sectionId) return sec;
          if (
            fromIndex < 0 ||
            fromIndex >= sec.elements.length ||
            toIndex < 0 ||
            toIndex >= sec.elements.length ||
            fromIndex === toIndex
          ) {
            return sec;
          }
          const arr = [...sec.elements];
          const [item] = arr.splice(fromIndex, 1);
          arr.splice(toIndex, 0, item);
          return { ...sec, elements: arr };
        }),
      }));
    },
    [commitDoc]
  );

  const handleMoveElementAcrossSections = useCallback(
    (fromSectionId: string, fromIndex: number, toSectionId: string, toIndex: number) => {
      if (fromSectionId === toSectionId) {
        handleReorderElement(fromSectionId, fromIndex, toIndex);
        return;
      }

      const fromSec = doc.sections.find((s) => s.id === fromSectionId);
      const moved = fromSec?.elements[fromIndex];
      if (!moved) return;

      commitDoc((prev) => ({
        ...prev,
        sections: prev.sections.map((sec) => {
          if (sec.id === fromSectionId) {
            return {
              ...sec,
              elements: sec.elements.filter((_, idx) => idx !== fromIndex),
            };
          }
          if (sec.id === toSectionId) {
            const arr = [...sec.elements];
            const safeIdx = Math.max(0, Math.min(toIndex, arr.length));
            arr.splice(safeIdx, 0, moved);
            return { ...sec, elements: arr };
          }
          return sec;
        }),
      }));
      setSelection({ type: 'element', sectionId: toSectionId, elementId: moved.id });
    },
    [commitDoc, doc.sections, handleReorderElement]
  );

  const handleDuplicateElement = useCallback(
    (sectionId: string, elementId: string) => {
      const sec = doc.sections.find((s) => s.id === sectionId);
      const target = sec?.elements.find((e) => e.id === elementId);
      if (!sec || !target) return;
      const cloned: CanvasElement = {
        ...JSON.parse(JSON.stringify(target)),
        id: nextId('el'),
      };
      commitDoc((prev) => ({
        ...prev,
        sections: prev.sections.map((s) => {
          if (s.id !== sectionId) return s;
          const idx = s.elements.findIndex((e) => e.id === elementId);
          const arr = [...s.elements];
          arr.splice(idx + 1, 0, cloned);
          return { ...s, elements: arr };
        }),
      }));
      setSelection({ type: 'element', sectionId, elementId: cloned.id });
    },
    [commitDoc, doc.sections]
  );

  const handleDeleteElement = useCallback(
    (sectionId: string, elementId: string) => {
      const sec = doc.sections.find((s) => s.id === sectionId);
      const target = sec?.elements.find((e) => e.id === elementId);
      commitDoc((prev) => ({
        ...prev,
        sections: prev.sections.map((s) =>
          s.id === sectionId
            ? { ...s, elements: s.elements.filter((e) => e.id !== elementId) }
            : s
        ),
      }));
      if (selection.type === 'element' && selection.elementId === elementId) {
        setSelection({ type: 'section', sectionId });
      }
      if (target) {
        showToast(`パーツ「${target.label}」を削除しました`, true);
      }
    },
    [commitDoc, doc.sections, selection, showToast]
  );

  const handleUpdateElementProps = useCallback(
    (sectionId: string, elementId: string, partial: Record<string, any>) => {
      commitDoc(
        (prev) => ({
          ...prev,
          sections: prev.sections.map((s) =>
            s.id === sectionId
              ? {
                  ...s,
                  elements: s.elements.map((el) =>
                    el.id === elementId ? { ...el, props: { ...el.props, ...partial } } : el
                  ),
                }
              : s
          ),
        }),
        `el-props-${elementId}`
      );
    },
    [commitDoc]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // 日本語 IME 変換中の Escape 等ではモーダル・選択を一切誤操作しない
      if (e.isComposing || e.keyCode === 229) return;

      // モーダルが開いている間は裏のキャンバス操作を完全に隔離する
      if (aiModalOpen || projectModalOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          if (aiModalOpen) setAiModalOpen(false);
          if (projectModalOpen) setProjectModalOpen(false);
        }
        return;
      }

      const target = e.target as HTMLElement | null;
      const isEditingText =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;
      if (isEditingText) return;

      if (e.key === 'Escape') {
        if (previewMode) setPreviewMode(false);
        else setSelection({ type: 'page' });
        return;
      }

      if (previewMode) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
        if (selection.type === 'element') {
          e.preventDefault();
          handleDuplicateElement(selection.sectionId, selection.elementId);
        } else if (selection.type === 'section') {
          e.preventDefault();
          handleDuplicateSection(selection.sectionId);
        }
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selection.type === 'element') {
          e.preventDefault();
          handleDeleteElement(selection.sectionId, selection.elementId);
        } else if (selection.type === 'section') {
          e.preventDefault();
          handleDeleteSection(selection.sectionId);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    aiModalOpen,
    handleDeleteElement,
    handleDeleteSection,
    handleDuplicateElement,
    handleDuplicateSection,
    handleRedo,
    handleUndo,
    previewMode,
    projectModalOpen,
    selection,
  ]);

  const handleChangeViewport = (vp: DeviceViewport) => {
    setViewport(vp);
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-[#F3F3F1] text-zinc-900 relative">
      {!previewMode && (
        <LeftDrawer
          activeTab={leftTab}
          open={leftOpen}
          isCompactScreen={isCompactScreen}
          doc={doc}
          selection={selection}
          aiSettings={aiSettings}
          onSelectTab={setLeftTab}
          onToggleOpen={() => openLeftPanel(!leftOpen)}
          onApplyStarter={handleApplyStarter}
          onAddSection={handleAddSection}
          onAddElement={handleAddElement}
          onSelectTarget={(target) => {
            setSelection(target);
            setRightTab('edit');
            openRightPanel(true);
          }}
          onMoveSection={handleMoveSection}
          onDuplicateSection={handleDuplicateSection}
          onDeleteSection={handleDeleteSection}
          onMoveElement={handleMoveElement}
          onDuplicateElement={handleDuplicateElement}
          onDeleteElement={handleDeleteElement}
          onUpdateTheme={(nextTheme: ThemeConfig) =>
            commitDoc((prev) => ({ ...prev, theme: nextTheme }), 'theme')
          }
          onUpdatePageBackground={(nextBg) =>
            commitDoc((prev) => ({ ...prev, pageBackground: nextBg }), 'page-bg')
          }
          onUpdateThemeAndBackground={(nextTheme, nextBg) =>
            commitDoc((prev) => ({ ...prev, theme: nextTheme, pageBackground: nextBg }))
          }
          onUpdateAiSettings={(next) => {
            setAiSettings(next);
            saveAiSettings(next);
          }}
          onOpenAiModal={() => setAiModalOpen(true)}
        />
      )}

      <CanvasStage
        doc={doc}
        viewport={viewport}
        zoom={zoom}
        previewMode={previewMode}
        selection={selection}
        canUndo={history.past.length > 0}
        canRedo={history.future.length > 0}
        leftOpen={leftOpen}
        rightOpen={rightOpen}
        modalsOpen={aiModalOpen || projectModalOpen}
        onChangeViewport={handleChangeViewport}
        onChangeZoom={setZoom}
        onTogglePreview={() => setPreviewMode((p) => !p)}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onSelectTarget={(target) => {
          setSelection(target);
          setRightTab('edit');
          if (!rightOpen && !isCompactScreen) setRightOpen(true);
        }}
        onOpenPromptTab={() => {
          setRightTab('prompt');
          openRightPanel(true);
        }}
        onMoveSection={handleMoveSection}
        onReorderSection={handleReorderSection}
        onInsertSectionAt={handleInsertSectionAt}
        onDuplicateSection={handleDuplicateSection}
        onDeleteSection={handleDeleteSection}
        onMoveElement={handleMoveElement}
        onReorderElement={handleReorderElement}
        onMoveElementAcrossSections={handleMoveElementAcrossSections}
        onDuplicateElement={handleDuplicateElement}
        onDeleteElement={handleDeleteElement}
        onInsertElement={handleInsertElement}
        onUpdateElementProps={handleUpdateElementProps}
        onOpenProjectModal={() => setProjectModalOpen(true)}
      />

      {!previewMode && (
        <RightPanel
          open={rightOpen}
          isCompactScreen={isCompactScreen}
          activeTab={rightTab}
          doc={doc}
          selection={selection}
          onToggleOpen={() => openRightPanel(!rightOpen)}
          onSelectTab={setRightTab}
          onSelectTarget={setSelection}
          onOpenPageBackground={() => {
            setLeftTab('theme');
            openLeftPanel(true);
          }}
          onUpdateDocMeta={(partial) =>
            commitDoc((prev) => ({ ...prev, ...partial }), 'doc-meta')
          }
          onUpdateSection={(sectionId, updater) =>
            commitDoc(
              (prev) => ({
                ...prev,
                sections: prev.sections.map((s) => (s.id === sectionId ? updater(s) : s)),
              }),
              `sec-${sectionId}`
            )
          }
          onUpdateElement={(sectionId, elementId, updater) =>
            commitDoc(
              (prev) => ({
                ...prev,
                sections: prev.sections.map((s) =>
                  s.id === sectionId
                    ? {
                        ...s,
                        elements: s.elements.map((el): CanvasElement =>
                          el.id === elementId ? updater(el) : el
                        ),
                      }
                    : s
                ),
              }),
              `el-${elementId}`
            )
          }
          onNotify={(msg) => showToast(msg)}
        />
      )}

      {toast && (
        <div
          key={toast.id}
          role="status"
          className="studio-toast fixed bottom-16 left-1/2 z-50 flex items-center gap-3 bg-zinc-900 text-white px-4 py-2 rounded-full shadow-lg text-xs font-medium whitespace-nowrap"
        >
          <span>{toast.message}</span>
          {toast.withUndo && history.past.length > 0 && (
            <button
              type="button"
              onClick={() => {
                handleUndo();
                setToast(null);
              }}
              className="text-blue-300 hover:text-blue-200 font-semibold underline underline-offset-2"
            >
              元に戻す
            </button>
          )}
        </div>
      )}

      <AiModal
        open={aiModalOpen}
        doc={doc}
        aiSettings={aiSettings}
        onClose={() => setAiModalOpen(false)}
        onApplyGenerated={(nextDoc) => {
          commitDoc(nextDoc);
          setSelection({ type: 'page' });
          showToast('AIの構成案をキャンバスへ反映しました', true);
        }}
        onOpenAiSettings={() => {
          setLeftTab('ai');
          openLeftPanel(true);
        }}
      />

      <ProjectModal
        open={projectModalOpen}
        doc={doc}
        onClose={() => setProjectModalOpen(false)}
        onImportProject={(imported) => {
          commitDoc(imported);
          setSelection({ type: 'page' });
          showToast('プロジェクトを読み込みました', true);
        }}
        onResetDefault={() => {
          commitDoc(STARTER_TEMPLATES[0].build());
          setSelection({ type: 'page' });
          showToast('初期テンプレートに戻しました', true);
        }}
        onClearAllSections={() => {
          commitDoc((prev) => ({ ...prev, sections: [] }));
          setSelection({ type: 'page' });
          showToast('すべてのセクションを消去しました', true);
        }}
      />
    </div>
  );
}

export default App;
