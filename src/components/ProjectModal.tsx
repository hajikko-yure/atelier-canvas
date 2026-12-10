import React, { useRef, useState } from 'react';
import { Download, RotateCcw, Upload, X } from 'lucide-react';
import type { ProjectDocument } from '../types/studio';
import { exportProjectJson } from '../utils/storage';

interface ProjectModalProps {
  open: boolean;
  doc: ProjectDocument;
  onClose: () => void;
  onImportProject: (doc: ProjectDocument) => void;
  onResetDefault: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  open,
  doc,
  onClose,
  onImportProject,
  onResetDefault,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as ProjectDocument;
        if (!parsed || !Array.isArray(parsed.sections) || !parsed.theme?.colors) {
          throw new Error('正しいプロジェクト JSON ではありません。');
        }
        onImportProject(parsed);
        onClose();
      } catch (err) {
        setError(err instanceof Error ? err.message : '読み込みに失敗しました。');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800">プロジェクトの保存と復元</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <p className="text-xs text-slate-500 leading-relaxed">
            作業内容はブラウザに自動保存されています。別端末への移行やバックアップには JSON エクスポートをご利用ください。
          </p>

          <button
            type="button"
            onClick={() => exportProjectJson(doc)}
            className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 flex items-center justify-center gap-2"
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
            className="w-full py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 flex items-center justify-center gap-2"
          >
            <Upload className="w-4 h-4" />
            JSON ファイルから読み込む
          </button>

          <button
            type="button"
            onClick={() => {
              onResetDefault();
              onClose();
            }}
            className="w-full py-2.5 px-4 rounded-xl border border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            初期テンプレートに戻す
          </button>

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
