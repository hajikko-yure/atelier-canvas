import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Download, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import { createElement, nextId } from '../data/catalog';
import {
  COLOR_PALETTES,
  createDefaultPageBackground,
  createDefaultTheme,
  createTransparentBackground,
} from '../data/themes';
import type {
  BackgroundConfig,
  ElementKind,
  ProjectDocument,
  SectionBlock,
  SectionLayout,
} from '../types/studio';
import { exportProjectJson } from '../utils/storage';

interface ProjectModalProps {
  open: boolean;
  doc: ProjectDocument;
  onClose: () => void;
  onImportProject: (doc: ProjectDocument) => void;
  onResetDefault: () => void;
  onClearAllSections: () => void;
}

const VALID_LAYOUTS = new Set<SectionLayout>([
  'stack',
  'grid-2',
  'grid-3',
  'grid-4',
  'split-left',
  'split-right',
  'bento',
  'mobile-frame',
]);

const VALID_SURFACES = new Set<SectionBlock['surfaceStyle']>([
  'transparent',
  'card',
  'glass',
  'tonal',
  'bordered',
]);

const VALID_KINDS = new Set<ElementKind>([
  'm3-top-app-bar',
  'm3-nav-bar',
  'm3-button',
  'm3-button-group',
  'm3-fab',
  'm3-chip-group',
  'm3-search-bar',
  'm3-tabs',
  'm3-card',
  'm3-list',
  'm3-input',
  'm3-switch',
  'm3-slider',
  'm3-progress',
  'm3-snackbar',
  'web-eyebrow-heading',
  'web-paragraph',
  'web-image',
  'web-bento-card',
  'web-stat-row',
  'web-pricing-card',
  'web-quote',
  'web-faq',
  'web-footer',
  'web-spacer',
]);

function sanitizeBackground(raw: any, fallback: BackgroundConfig): BackgroundConfig {
  if (!raw || typeof raw !== 'object') return fallback;
  return {
    ...fallback,
    ...raw,
    meshColors:
      Array.isArray(raw.meshColors) && raw.meshColors.length === 3
        ? [String(raw.meshColors[0]), String(raw.meshColors[1]), String(raw.meshColors[2])]
        : fallback.meshColors,
    image: raw.image && typeof raw.image === 'object' && typeof raw.image.src === 'string'
      ? {
          src: raw.image.src,
          sourceName: String(raw.image.sourceName || '画像'),
          roleDescription: String(raw.image.roleDescription || ''),
          fit: raw.image.fit === 'contain' ? 'contain' : 'cover',
          position: raw.image.position || 'center',
          opacity: typeof raw.image.opacity === 'number' ? raw.image.opacity : 0.78,
          blur: typeof raw.image.blur === 'number' ? raw.image.blur : 0,
          brightness: typeof raw.image.brightness === 'number' ? raw.image.brightness : 1,
          overlayColor: String(raw.image.overlayColor || '#0F172A'),
          overlayOpacity: typeof raw.image.overlayOpacity === 'number' ? raw.image.overlayOpacity : 0.2,
          attachment: raw.image.attachment === 'fixed' ? 'fixed' : 'scroll',
        }
      : null,
  };
}

function sanitizeImportedProject(raw: any): ProjectDocument {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.sections) || !raw.theme?.colors) {
    throw new Error('正しいプロジェクト JSON 形式ではありません。');
  }

  const defaultTheme = createDefaultTheme();
  const paletteFallback = COLOR_PALETTES[0];
  const mergedColors = {
    ...paletteFallback,
    ...(typeof raw.theme.colors === 'object' ? raw.theme.colors : {}),
  };

  const theme = {
    ...defaultTheme,
    ...raw.theme,
    colors: mergedColors,
  };

  const pageBackground = sanitizeBackground(
    raw.pageBackground,
    createDefaultPageBackground(mergedColors)
  );

  const sections: SectionBlock[] = raw.sections
    .filter((s: any) => s && typeof s === 'object')
    .map((s: any) => ({
      id: typeof s.id === 'string' && s.id ? s.id : nextId('sec'),
      name: String(s.name || 'セクション'),
      roleNote: String(s.roleNote || ''),
      layout: VALID_LAYOUTS.has(s.layout) ? s.layout : 'stack',
      contentWidth:
        s.contentWidth === 'narrow' ||
        s.contentWidth === 'medium' ||
        s.contentWidth === 'wide' ||
        s.contentWidth === 'full'
          ? s.contentWidth
          : 'wide',
      paddingY: typeof s.paddingY === 'number' ? s.paddingY : 40,
      paddingX: typeof s.paddingX === 'number' ? s.paddingX : 32,
      gap: typeof s.gap === 'number' ? s.gap : 16,
      surfaceStyle: VALID_SURFACES.has(s.surfaceStyle) ? s.surfaceStyle : 'transparent',
      cardRadius: typeof s.cardRadius === 'number' ? s.cardRadius : 20,
      background: sanitizeBackground(s.background, createTransparentBackground(mergedColors)),
      dividerTop: s.dividerTop || 'none',
      dividerBottom: s.dividerBottom || 'none',
      elements: Array.isArray(s.elements)
        ? s.elements
            .filter((el: any) => el && typeof el === 'object' && VALID_KINDS.has(el.kind))
            .map((el: any) => ({
              ...createElement(el.kind),
              id: typeof el.id === 'string' && el.id ? el.id : nextId('el'),
              label: typeof el.label === 'string' ? el.label : createElement(el.kind).label,
              props: {
                ...createElement(el.kind).props,
                ...(el.props && typeof el.props === 'object' ? el.props : {}),
              },
              style: el.style && typeof el.style === 'object' ? { ...el.style } : {},
            }))
        : [],
    }));

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : nextId('proj'),
    title: String(raw.title || '無題のプロジェクト'),
    siteConcept: String(raw.siteConcept || ''),
    theme,
    pageBackground,
    sections,
    includeMultiPageRule: raw.includeMultiPageRule !== false,
    customNotes: String(raw.customNotes || ''),
    updatedAt: new Date().toISOString(),
  };
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  open,
  doc,
  onClose,
  onImportProject,
  onResetDefault,
  onClearAllSections,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<'reset' | 'clear' | null>(null);

  useEffect(() => {
    if (!open) {
      setConfirmAction(null);
      setError(null);
    }
  }, [open]);

  if (!open) return null;

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const raw = JSON.parse(String(reader.result));
        const sanitized = sanitizeImportedProject(raw);
        onImportProject(sanitized);
        onClose();
      } catch (err) {
        setError(err instanceof Error ? err.message : '読み込みに失敗しました。');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-zinc-950/45 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        className="bg-white rounded-2xl border border-[#E5E5E2] shadow-2xl max-w-md w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#E5E5E2] flex items-center justify-between">
          <h3 id="project-modal-title" className="text-sm font-bold text-zinc-900">
            保存・読み込み・初期化
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <p className="text-xs text-zinc-500 leading-relaxed">
            編集内容はブラウザに自動保存されています。別端末への移動やバックアップには JSON 書き出しをご利用ください。
          </p>

          <button
            type="button"
            onClick={() => exportProjectJson(doc)}
            className="w-full py-2.5 px-4 rounded-xl bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            JSON としてダウンロード
          </button>

          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImport}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-full py-2.5 px-4 rounded-xl border border-[#E5E5E2] text-zinc-800 text-xs font-semibold hover:bg-[#F8F8F7] flex items-center justify-center gap-2"
          >
            <Upload className="w-4 h-4" />
            JSON ファイルから読み込む
          </button>

          <div className="pt-2 border-t border-[#E5E5E2] space-y-2">
            {confirmAction === null ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmAction('reset')}
                  className="py-2 px-3 rounded-xl border border-[#E5E5E2] text-zinc-700 text-xs font-medium hover:bg-zinc-50 flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  初期状態に戻す
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAction('clear')}
                  className="py-2 px-3 rounded-xl border border-rose-200 text-rose-600 text-xs font-medium hover:bg-rose-50 flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  すべて空にする
                </button>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-2.5">
                <div className="flex items-start gap-2 text-xs text-rose-900 font-medium">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>
                    {confirmAction === 'reset'
                      ? '現在のページ内容を初期テンプレートに戻しますか？（あとから元に戻すで復帰できます）'
                      : 'すべてのセクションを削除して空のキャンバスにしますか？（あとから元に戻すで復帰できます）'}
                  </span>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-600 hover:bg-white"
                  >
                    やめる
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirmAction === 'reset') onResetDefault();
                      else onClearAllSections();
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700"
                  >
                    実行する
                  </button>
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
