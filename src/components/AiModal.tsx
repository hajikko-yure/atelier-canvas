import React, { useEffect, useState } from 'react';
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
  '建築設計事務所の紹介サイト。生成りの和紙調背景に方眼模様、落ち着いたテラコッタと明朝体で。',
  '個人開発者向けの音声メモアプリ紹介ページ。丸みのあるカードとスマホ画面見本を中心に。',
  '北欧雑貨と珈琲豆のオンラインストア。温かみのあるクラフト感、写真背景に柔らかなぼかしを重ねた構成で。',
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

  useEffect(() => {
    if (!open) {
      setError(null);
    }
  }, [open]);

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
    <div
      className="fixed inset-0 z-50 bg-zinc-950/45 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => {
        if (!loading) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-modal-title"
        className="bg-white rounded-2xl border border-[#E5E5E2] shadow-2xl max-w-lg w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#E5E5E2] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-zinc-900" />
            <h3 id="ai-modal-title" className="text-sm font-bold text-zinc-900">AI で構成のたたき台を作る</h3>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {!aiSettings.apiKey && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-2">
              <span>API キーが未設定です。利用する場合は左パネルの設定から入力してください。</span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAiSettings();
                }}
                className="px-2.5 py-1 rounded-lg bg-amber-700 text-white font-medium shrink-0 hover:bg-amber-800"
              >
                設定を開く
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
            <div className="text-[11px] text-zinc-500 mb-1.5">入力例をクリックして試す</div>
            <div className="space-y-1.5">
              {SAMPLE_PROMPTS.map((sp, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setInstruction(sp)}
                  className="w-full text-left text-[11px] px-3 py-2 rounded-xl border border-[#E5E5E2] bg-[#F8F8F7] hover:border-zinc-900 text-zinc-700"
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

        <div className="px-5 py-3.5 bg-[#F8F8F7] border-t border-[#E5E5E2] flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-600 hover:bg-zinc-200/70 disabled:opacity-40"
          >
            キャンセル
          </button>
          <button
            type="button"
            disabled={loading || !instruction.trim()}
            onClick={handleGenerate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {loading ? '構成を作成中...' : 'キャンバスへ反映'}
          </button>
        </div>
      </div>
    </div>
  );
};
