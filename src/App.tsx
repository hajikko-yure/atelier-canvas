import { useCallback, useEffect, useState } from 'react';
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

export function App() {
  const [doc, setDoc] = useState<ProjectDocument>(() => loadProjectFromStorage());
  const [past, setPast] = useState<ProjectDocument[]>([]);
  const [future, setFuture] = useState<ProjectDocument[]>([]);

  const [leftTab, setLeftTab] = useState<LeftTabId>('components');
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightTab, setRightTab] = useState<'edit' | 'prompt'>('edit');
  const [rightOpen, setRightOpen] = useState(true);

  const [viewport, setViewport] = useState<DeviceViewport>('desktop');
  const [zoom, setZoom] = useState(55);
  const [previewMode, setPreviewMode] = useState(false);
  const [selection, setSelection] = useState<SelectionTarget>({ type: 'page' });

  const [aiSettings, setAiSettings] = useState<AiSettings>(() => loadAiSettings());
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);

  const commitDoc = useCallback((updater: ProjectDocument | ((prev: ProjectDocument) => ProjectDocument)) => {
    setDoc((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      const stamped: ProjectDocument = { ...next, updatedAt: new Date().toISOString() };
      setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), prev]);
      setFuture([]);
      saveProjectToStorage(stamped);
      return stamped;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setPast((p) => {
      if (p.length === 0) return p;
      const previous = p[p.length - 1];
      setDoc((curr) => {
        setFuture((f) => [curr, ...f]);
        saveProjectToStorage(previous);
        return previous;
      });
      return p.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setDoc((curr) => {
        setPast((p) => [...p, curr]);
        saveProjectToStorage(next);
        return next;
      });
      return f.slice(1);
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingText =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';
      if (isEditingText) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if (e.key === 'Escape') {
        if (previewMode) setPreviewMode(false);
        else setSelection({ type: 'page' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRedo, handleUndo, previewMode]);

  const handleApplyStarter = (starterId: string) => {
    const found = STARTER_TEMPLATES.find((s) => s.id === starterId);
    if (!found) return;
    commitDoc(found.build());
    setSelection({ type: 'page' });
  };

  const handleAddSection = (templateId: string) => {
    const tpl = SECTION_TEMPLATES.find((t) => t.id === templateId) ?? SECTION_TEMPLATES[1];
    const newSec = tpl.build(doc.theme.colors);
    commitDoc((prev) => {
      const idx =
        selection.type !== 'page'
          ? prev.sections.findIndex((s) => s.id === selection.sectionId)
          : -1;
      const nextSections = [...prev.sections];
      if (idx >= 0) nextSections.splice(idx + 1, 0, newSec);
      else nextSections.push(newSec);
      return { ...prev, sections: nextSections };
    });
    setSelection({ type: 'section', sectionId: newSec.id });
    setRightTab('edit');
    setRightOpen(true);
  };

  const handleAddElement = (kind: ElementKind) => {
    const el = createElement(kind);
    let targetSectionId =
      selection.type !== 'page'
        ? selection.sectionId
        : doc.sections[doc.sections.length - 1]?.id;

    if (!targetSectionId) {
      const freshSec = SECTION_TEMPLATES[1].build(doc.theme.colors);
      freshSec.elements = [el];
      commitDoc((prev) => ({ ...prev, sections: [freshSec] }));
      setSelection({ type: 'element', sectionId: freshSec.id, elementId: el.id });
      setRightTab('edit');
      setRightOpen(true);
      return;
    }

    commitDoc((prev) => ({
      ...prev,
      sections: prev.sections.map((sec) =>
        sec.id === targetSectionId ? { ...sec, elements: [...sec.elements, el] } : sec
      ),
    }));
    setSelection({ type: 'element', sectionId: targetSectionId, elementId: el.id });
    setRightTab('edit');
    setRightOpen(true);
  };

  const handleMoveSection = (sectionId: string, dir: -1 | 1) => {
    commitDoc((prev) => {
      const idx = prev.sections.findIndex((s) => s.id === sectionId);
      const nextIdx = idx + dir;
      if (idx < 0 || nextIdx < 0 || nextIdx >= prev.sections.length) return prev;
      const arr = [...prev.sections];
      const [item] = arr.splice(idx, 1);
      arr.splice(nextIdx, 0, item);
      return { ...prev, sections: arr };
    });
  };

  const handleDuplicateSection = (sectionId: string) => {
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
  };

  const handleDeleteSection = (sectionId: string) => {
    commitDoc((prev) => ({
      ...prev,
      sections: prev.sections.filter((s) => s.id !== sectionId),
    }));
    if (selection.type !== 'page' && selection.sectionId === sectionId) {
      setSelection({ type: 'page' });
    }
  };

  const handleMoveElement = (sectionId: string, elementId: string, dir: -1 | 1) => {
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
  };

  const handleDeleteElement = (sectionId: string, elementId: string) => {
    commitDoc((prev) => ({
      ...prev,
      sections: prev.sections.map((sec) =>
        sec.id === sectionId
          ? { ...sec, elements: sec.elements.filter((e) => e.id !== elementId) }
          : sec
      ),
    }));
    if (selection.type === 'element' && selection.elementId === elementId) {
      setSelection({ type: 'section', sectionId });
    }
  };

  const handleChangeViewport = (vp: DeviceViewport) => {
    setViewport(vp);
    setZoom(vp === 'desktop' ? 76 : vp === 'tablet' ? 88 : 96);
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-slate-100 text-slate-900">
      {!previewMode && (
        <LeftDrawer
          activeTab={leftTab}
          open={leftOpen}
          doc={doc}
          selection={selection}
          aiSettings={aiSettings}
          onSelectTab={setLeftTab}
          onToggleOpen={() => setLeftOpen((o) => !o)}
          onApplyStarter={handleApplyStarter}
          onAddSection={handleAddSection}
          onAddElement={handleAddElement}
          onSelectTarget={(target) => {
            setSelection(target);
            setRightTab('edit');
            setRightOpen(true);
          }}
          onMoveSection={handleMoveSection}
          onDuplicateSection={handleDuplicateSection}
          onDeleteSection={handleDeleteSection}
          onMoveElement={handleMoveElement}
          onDeleteElement={handleDeleteElement}
          onUpdateTheme={(nextTheme: ThemeConfig) =>
            commitDoc((prev) => ({ ...prev, theme: nextTheme }))
          }
          onUpdatePageBackground={(nextBg) =>
            commitDoc((prev) => ({ ...prev, pageBackground: nextBg }))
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
        canUndo={past.length > 0}
        canRedo={future.length > 0}
        onChangeViewport={handleChangeViewport}
        onChangeZoom={setZoom}
        onTogglePreview={() => setPreviewMode((p) => !p)}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onSelectTarget={(target) => {
          setSelection(target);
          setRightTab('edit');
          if (!rightOpen) setRightOpen(true);
        }}
        onMoveSection={handleMoveSection}
        onDuplicateSection={handleDuplicateSection}
        onDeleteSection={handleDeleteSection}
        onMoveElement={handleMoveElement}
        onDeleteElement={handleDeleteElement}
        onQuickAddSection={() => handleAddSection('sec-bento')}
        onOpenProjectModal={() => setProjectModalOpen(true)}
        onOpenAiModal={() => setAiModalOpen(true)}
        onClearAll={() => {
          commitDoc((prev) => ({ ...prev, sections: [] }));
          setSelection({ type: 'page' });
        }}
      />

      {!previewMode && (
        <RightPanel
          open={rightOpen}
          activeTab={rightTab}
          doc={doc}
          selection={selection}
          onToggleOpen={() => setRightOpen((o) => !o)}
          onSelectTab={setRightTab}
          onSelectTarget={setSelection}
          onUpdateDocMeta={(partial) => commitDoc((prev) => ({ ...prev, ...partial }))}
          onUpdateSection={(sectionId, updater) =>
            commitDoc((prev) => ({
              ...prev,
              sections: prev.sections.map((s) => (s.id === sectionId ? updater(s) : s)),
            }))
          }
          onUpdateElement={(sectionId, elementId, updater) =>
            commitDoc((prev) => ({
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
            }))
          }
        />
      )}

      <AiModal
        open={aiModalOpen}
        doc={doc}
        aiSettings={aiSettings}
        onClose={() => setAiModalOpen(false)}
        onApplyGenerated={(nextDoc) => {
          commitDoc(nextDoc);
          setSelection({ type: 'page' });
        }}
        onOpenAiSettings={() => {
          setLeftTab('ai');
          setLeftOpen(true);
        }}
      />

      <ProjectModal
        open={projectModalOpen}
        doc={doc}
        onClose={() => setProjectModalOpen(false)}
        onImportProject={(imported) => {
          commitDoc(imported);
          setSelection({ type: 'page' });
        }}
        onResetDefault={() => {
          commitDoc(STARTER_TEMPLATES[0].build());
          setSelection({ type: 'page' });
        }}
      />
    </div>
  );
}

export default App;
