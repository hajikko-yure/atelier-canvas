import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

const ICON_PRESETS: { name: string; label: string }[] = [
  { name: 'layers', label: 'レイヤー' },
  { name: 'bolt', label: 'スピード' },
  { name: 'auto_awesome', label: 'おすすめ' },
  { name: 'palette', label: 'デザイン' },
  { name: 'grid_view', label: 'グリッド' },
  { name: 'dashboard', label: '管理画面' },
  { name: 'rocket_launch', label: '開始' },
  { name: 'check_circle', label: '完了' },
  { name: 'star', label: 'お気に入り' },
  { name: 'favorite', label: 'ハート' },
  { name: 'bookmark', label: '保存' },
  { name: 'home', label: 'ホーム' },
  { name: 'search', label: '検索' },
  { name: 'explore', label: '発見' },
  { name: 'person', label: 'ユーザー' },
  { name: 'group', label: 'チーム' },
  { name: 'mail', label: 'メール' },
  { name: 'chat_bubble', label: 'チャット' },
  { name: 'calendar_today', label: '予定' },
  { name: 'schedule', label: '時間' },
  { name: 'lock', label: 'セキュリティ' },
  { name: 'shield', label: '保護' },
  { name: 'settings', label: '設定' },
  { name: 'menu_book', label: '資料' },
];

interface IconPickerProps {
  label?: string;
  value: string;
  onChange: (nextIcon: string) => void;
}

export const IconPicker: React.FC<IconPickerProps> = ({ label = 'アイコン', value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [showCustom, setShowCustom] = useState(false);

  const currentPreset = ICON_PRESETS.find((ic) => ic.name === value);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="studio-label mb-0">{label}</span>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border border-[#E5E5E2] bg-white hover:border-zinc-900 text-[11px] font-medium text-zinc-700 transition-colors"
        >
          <span className="material-symbols-rounded text-sm text-zinc-900">
            {value || 'layers'}
          </span>
          <span>{currentPreset ? currentPreset.label : value || '選択'}</span>
          <span className="text-[10px] text-zinc-400">{open ? '閉じる' : '変更'}</span>
        </button>
      </div>

      {open && (
        <div className="p-2 rounded-lg border border-[#E5E5E2] bg-[#F8F8F7] space-y-2">
          <div className="grid grid-cols-6 gap-1">
            {ICON_PRESETS.map((ic) => {
              const active = value === ic.name;
              return (
                <button
                  key={ic.name}
                  type="button"
                  title={`${ic.label} (${ic.name})`}
                  onClick={() => {
                    onChange(ic.name);
                    setOpen(false);
                  }}
                  className={`h-7 rounded-md flex items-center justify-center transition-colors ${
                    active
                      ? 'bg-zinc-900 text-white'
                      : 'text-zinc-600 hover:bg-white hover:text-zinc-900'
                  }`}
                >
                  <span className="material-symbols-rounded text-base">{ic.name}</span>
                </button>
              );
            })}
          </div>

          <div>
            <button
              type="button"
              onClick={() => setShowCustom((v) => !v)}
              className="inline-flex items-center gap-0.5 text-[10px] text-zinc-500 hover:text-zinc-900"
            >
              {showCustom ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              アイコン名で直接入力
            </button>
            {showCustom && (
              <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="アイコン名（英語、例: star / home）"
                className="studio-input text-xs font-mono mt-1"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
