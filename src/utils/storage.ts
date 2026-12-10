import { STARTER_TEMPLATES } from '../data/starters';
import type { ProjectDocument } from '../types/studio';

const CURRENT_PROJECT_KEY = 'atelier_canvas_current_project_v1';

export function loadProjectFromStorage(): ProjectDocument {
  try {
    const raw = localStorage.getItem(CURRENT_PROJECT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ProjectDocument;
      if (parsed && Array.isArray(parsed.sections) && parsed.theme?.colors) {
        return parsed;
      }
    }
  } catch {
    // fallback to starter
  }
  return STARTER_TEMPLATES[0].build();
}

export function saveProjectToStorage(doc: ProjectDocument): void {
  try {
    localStorage.setItem(CURRENT_PROJECT_KEY, JSON.stringify(doc));
  } catch {
    // localStorage quota exceeded when large image is used: store without embedded large data URLs? Keep silent fallback
  }
}

export function exportProjectJson(doc: ProjectDocument): void {
  const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(doc.title || 'atelier-design').replace(/[^a-zA-Z0-9ぁ-んァ-ヶ一-龠_-]+/g, '_')}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportPromptMarkdown(title: string, promptText: string): void {
  const blob = new Blob([promptText], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(title || 'design-prompt').replace(/[^a-zA-Z0-9ぁ-んァ-ヶ一-龠_-]+/g, '_')}.md`;
  a.click();
  URL.revokeObjectURL(url);
}
