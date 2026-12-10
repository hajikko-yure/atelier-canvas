import React, { useState } from 'react';
import { Loader2, Sparkles, X } from 'lucide-react';
import type { AiSettings, ProjectDocument } from '../types/studio';
import { generateDesignFromPrompt } from '../utils/aiClient';

interface AiModalProps {
  open: boolean;
  doc: ProjectDocument;
  aiSettings: AiSettings;
  onClose: () => void;
  onApplyGenerated: (nextDoc: ProjectDocument) => void;
  onOpenAiSettings: () => void;
}

const SAMPLE_PROMPTS = [
  '建築設計事務所のポートフォリオサイト。生成りの和紙調背景に方眼グリッド、落ち着いたテラコッタと明朝体で。',
  '個人開発者向けの AI 音声メモアプリ紹介ページ。M3 Expressive なカードとスマホ画面見本を中心に。',
  '北欧雑貨と珈琲豆のオンラインストア LP。温かみのあるクラフト感、写真背景＋ぼかしオーバーレイのヒーローで。',
];

export const AiModal: React.FC<AiModalProps> = ({
  open,
  doc,
  aiSettings,
  onClose,
  onApplyGenerated,
  onOpenAiSettings,
}) => {
  const [instruction, setInstruction] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleGenerate = async () => {
    if (!instruction.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const next = await generateDesignFromPrompt(instruction, aiSettings, doc);
      onApplyGenerated(next);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '生成に失敗しました。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-800">AI にたたき台を頼む</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {!aiSettings.apiKey && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-2">
              <span>API キーが未設定です。利用する場合は左パネルから設定してください。</span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAiSettings();
                }}
                className="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-medium shrink-0 hover:bg-amber-700"
              >
                設定へ
              </button>
            </div>
          )}

          <div>
            <label className="studio-label">作りたいページの世界観・目的</label>
            <textarea
              rows={4}
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="例：落ち着いたセージグリーンの背景に等高線模様を入れた、ヨガスタジオの予約ページ..."
              className="studio-input text-xs leading-relaxed"
            />
          </div>

          <div>
            <div className="text-[11px] text-slate-500 mb-1.5">入力例をクリックして試す</div>
            <div className="space-y-1.5">
              {SAMPLE_PROMPTS.map((sp, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setInstruction(sp)}
                  className="w-full text-left text-[11px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-indigo-50/40 text-slate-700"
                >
                  {sp}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-200/70"
          >
            キャンセル
          </button>
          <button
            type="button"
            disabled={loading || !instruction.trim()}
            onClick={handleGenerate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {loading ? '構成を生成中...' : 'キャンバスへ反映'}
          </button>
        </div>
      </div>
    </div>
  );
};
