import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { BUILTIN_ART_PRESETS, PATTERN_CATALOG, buildPatternDataUrl } from '../data/patterns';
import type { BackgroundConfig, BackgroundImageConfig, PatternKind } from '../types/studio';

interface BackgroundEditorProps {
  value: BackgroundConfig;
  allowTransparent?: boolean;
  onChange: (next: BackgroundConfig) => void;
}

function safeColorHex(raw: string, fallback = '#18181B'): string {
  return /^#[0-9A-Fa-f]{6}$/.test(raw) ? raw : fallback;
}

export const BackgroundEditor: React.FC<BackgroundEditorProps> = ({
  value,
  allowTransparent = false,
  onChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const currentExternalUrl =
    value.image && !value.image.src.startsWith('data:') ? value.image.src : '';
  const [urlDraft, setUrlDraft] = useState(currentExternalUrl);

  useEffect(() => {
    setUrlDraft(currentExternalUrl);
  }, [currentExternalUrl]);

  const applyExternalUrl = () => {
    const url = urlDraft.trim();
    if (!url) {
      if (currentExternalUrl) {
        patch({ image: null });
      }
      return;
    }
    if (value.image) {
      patchImage({
        src: url,
        sourceName: url.split('/').pop() || '外部URL画像',
      });
    } else {
      patch({
        image: {
          src: url,
          sourceName: url.split('/').pop() || '外部URL画像',
          roleDescription: '背景用の指定画像',
          fit: 'cover',
          position: 'center',
          opacity: 0.75,
          blur: 0,
          brightness: 1,
          overlayColor: '#0F172A',
          overlayOpacity: 0.25,
          attachment: 'scroll',
        },
      });
    }
  };

  const patch = (partial: Partial<BackgroundConfig>) => {
    onChange({ ...value, ...partial });
  };

  const patchImage = (partial: Partial<BackgroundImageConfig>) => {
    if (!value.image) return;
    onChange({
      ...value,
      image: { ...value.image, ...partial },
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      if (!src) return;
      onChange({
        ...value,
        image: {
          src,
          sourceName: file.name,
          roleDescription: `アップロード画像（${file.name}）`,
          fit: 'cover',
          position: 'center',
          opacity: 0.78,
          blur: 0,
          brightness: 1,
          overlayColor: '#0F172A',
          overlayOpacity: 0.2,
          attachment: 'scroll',
        },
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const setPresetArt = (presetId: string) => {
    const art = BUILTIN_ART_PRESETS.find((a) => a.id === presetId);
    if (!art) return;
    onChange({
      ...value,
      image: {
        src: art.dataUrl,
        sourceName: art.name,
        roleDescription: art.roleDescription,
        fit: 'cover',
        position: 'center',
        opacity: 0.78,
        blur: 0,
        brightness: 1,
        overlayColor: '#FFFFFF',
        overlayOpacity: 0.15,
        attachment: 'scroll',
      },
    });
  };

  const baseTypes: Array<{ id: BackgroundConfig['baseType']; label: string }> = [
    ...(allowTransparent ? [{ id: 'transparent' as const, label: '透過' }] : []),
    { id: 'solid', label: '単色' },
    { id: 'gradient', label: 'グラデ' },
    { id: 'mesh', label: 'オーロラ' },
  ];

  return (
    <div className="space-y-4">
      {/* ベース塗り */}
      <div>
        <label className="studio-label">ベース背景</label>
        <div
          className={`grid gap-1 bg-[#F3F3F1] p-1 rounded-xl ${
            allowTransparent ? 'grid-cols-4' : 'grid-cols-3'
          }`}
        >
          {baseTypes.map((bt) => (
            <button
              key={bt.id}
              type="button"
              onClick={() => patch({ baseType: bt.id })}
              className={`py-1.5 text-xs font-medium rounded-lg transition-colors ${
                value.baseType === bt.id
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              {bt.label}
            </button>
          ))}
        </div>

        {value.baseType === 'solid' && (
          <div className="mt-2.5 flex items-center gap-2">
            <input
              type="color"
              value={safeColorHex(value.solidColor, '#FAFAF8')}
              onChange={(e) => patch({ solidColor: e.target.value })}
              className="w-8 h-8 rounded-lg border border-[#E5E5E2] cursor-pointer shrink-0"
            />
            <input
              type="text"
              value={value.solidColor}
              onChange={(e) => patch({ solidColor: e.target.value })}
              className="studio-input font-mono text-xs"
            />
          </div>
        )}

        {value.baseType === 'gradient' && (
          <div className="mt-2.5 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  value={safeColorHex(value.gradientStart, '#FAFAF8')}
                  onChange={(e) => patch({ gradientStart: e.target.value })}
                  className="w-7 h-7 rounded border border-[#E5E5E2] cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  value={value.gradientStart}
                  onChange={(e) => patch({ gradientStart: e.target.value })}
                  className="studio-input font-mono text-xs"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  value={safeColorHex(value.gradientEnd, '#D8EFE5')}
                  onChange={(e) => patch({ gradientEnd: e.target.value })}
                  className="w-7 h-7 rounded border border-[#E5E5E2] cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  value={value.gradientEnd}
                  onChange={(e) => patch({ gradientEnd: e.target.value })}
                  className="studio-input font-mono text-xs"
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-zinc-500 mb-1">
                <span>角度</span>
                <span>{value.gradientAngle}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                value={value.gradientAngle}
                onChange={(e) => patch({ gradientAngle: Number(e.target.value) })}
                className="w-full accent-zinc-900"
              />
            </div>
          </div>
        )}

        {value.baseType === 'mesh' && (
          <div className="mt-2.5 space-y-2">
            <div className="text-[11px] text-zinc-500">ベース色と 3 つの光彩カラー</div>
            <div className="grid grid-cols-4 gap-2">
              <label className="flex flex-col items-center gap-1 text-[10px] text-zinc-500">
                <input
                  type="color"
                  value={safeColorHex(value.solidColor, '#FAFAF8')}
                  onChange={(e) => patch({ solidColor: e.target.value })}
                  className="w-8 h-8 rounded-lg border border-[#E5E5E2] cursor-pointer"
                />
                ベース
              </label>
              {value.meshColors.map((mc, idx) => (
                <label key={idx} className="flex flex-col items-center gap-1 text-[10px] text-zinc-500">
                  <input
                    type="color"
                    value={safeColorHex(mc, '#D8EFE5')}
                    onChange={(e) => {
                      const next = [...value.meshColors] as [string, string, string];
                      next[idx] = e.target.value;
                      patch({ meshColors: next });
                    }}
                    className="w-8 h-8 rounded-lg border border-[#E5E5E2] cursor-pointer"
                  />
                  光 {idx + 1}
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 背景模様（SVGパターン） */}
      <div className="pt-2 border-t border-[#E5E5E2]">
        <div className="flex items-center justify-between mb-2">
          <label className="studio-label mb-0">背景の模様</label>
          {value.pattern !== 'none' && (
            <button
              type="button"
              onClick={() => patch({ pattern: 'none' })}
              className="text-[11px] text-zinc-500 hover:text-rose-600"
            >
              クリア
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {PATTERN_CATALOG.map((pat) => {
            const previewUrl = buildPatternDataUrl(pat.id as PatternKind, '#334155', 0.36, 18, 0);
            const active = value.pattern === pat.id;
            return (
              <button
                key={pat.id}
                type="button"
                title={pat.description}
                onClick={() => patch({ pattern: pat.id })}
                className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border text-center transition-all ${
                  active
                    ? 'border-zinc-900 bg-zinc-100 text-zinc-900 font-semibold'
                    : 'border-[#E5E5E2] bg-white hover:border-zinc-400 text-zinc-600'
                }`}
              >
                <div
                  className="w-full h-7 rounded-md border border-[#E5E5E2] bg-[#F8F8F7]"
                  style={
                    previewUrl
                      ? {
                          backgroundImage: `url("${previewUrl}")`,
                          backgroundRepeat: 'repeat',
                          backgroundSize:
                            pat.id === 'topography' || pat.id === 'noise' ? '36px 36px' : '18px 18px',
                        }
                      : undefined
                  }
                />
                <span className="text-[11px] leading-tight whitespace-nowrap">{pat.name}</span>
              </button>
            );
          })}
        </div>

        {value.pattern !== 'none' && (
          <div className="mt-3 space-y-2.5 bg-[#F8F8F7] p-2.5 rounded-xl border border-[#E5E5E2]">
            {value.pattern !== 'noise' && (
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-zinc-600 w-14 shrink-0">模様の色</span>
                <input
                  type="color"
                  value={safeColorHex(value.patternColor, '#1B5E4A')}
                  onChange={(e) => patch({ patternColor: e.target.value })}
                  className="w-7 h-7 rounded border border-[#E5E5E2] cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  value={value.patternColor}
                  onChange={(e) => patch({ patternColor: e.target.value })}
                  className="studio-input font-mono text-xs"
                />
              </div>
            )}

            <div>
              <div className="flex justify-between text-[11px] text-zinc-600 mb-0.5">
                <span>濃さ</span>
                <span>{Math.round(value.patternOpacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={2}
                max={60}
                value={Math.round(value.patternOpacity * 100)}
                onChange={(e) => patch({ patternOpacity: Number(e.target.value) / 100 })}
                className="w-full accent-zinc-900"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-zinc-600 mb-0.5">
                <span>サイズ</span>
                <span>{value.patternScale}px</span>
              </div>
              <input
                type="range"
                min={10}
                max={80}
                value={value.patternScale}
                onChange={(e) => patch({ patternScale: Number(e.target.value) })}
                className="w-full accent-zinc-900"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-zinc-600 mb-0.5">
                <span>角度</span>
                <span>{value.patternRotation}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={180}
                step={15}
                value={value.patternRotation}
                onChange={(e) => patch({ patternRotation: Number(e.target.value) })}
                className="w-full accent-zinc-900"
              />
            </div>
          </div>
        )}
      </div>

      {/* 背景画像 */}
      <div className="pt-2 border-t border-[#E5E5E2]">
        <div className="flex items-center justify-between mb-2">
          <label className="studio-label mb-0">背景画像・アート</label>
          {value.image && (
            <button
              type="button"
              onClick={() => patch({ image: null })}
              className="inline-flex items-center gap-1 text-[11px] text-rose-600 hover:text-rose-700"
            >
              <Trash2 className="w-3 h-3" />
              削除
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />

        <div className="flex gap-1.5 mb-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border border-dashed border-zinc-300 bg-[#F8F8F7] text-zinc-700 text-xs font-medium hover:border-zinc-500 hover:bg-zinc-100 transition-colors"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            画像を選ぶ（アップロード）
          </button>
        </div>

        <div className="text-[11px] text-zinc-500 mb-1.5">内蔵アートから適用</div>
        <div className="grid grid-cols-3 gap-1.5 mb-2.5">
          {BUILTIN_ART_PRESETS.map((art) => (
            <button
              key={art.id}
              type="button"
              title={art.name}
              onClick={() => setPresetArt(art.id)}
              className={`group rounded-lg overflow-hidden border text-left transition-all ${
                value.image?.sourceName === art.name
                  ? 'border-zinc-900 ring-1 ring-zinc-900'
                  : 'border-[#E5E5E2] hover:border-zinc-400'
              }`}
            >
              <div
                className="h-9 w-full bg-cover bg-center"
                style={{ backgroundImage: `url("${art.dataUrl}")` }}
              />
              <div className="px-1.5 py-1 text-[10px] text-zinc-700 truncate bg-white">
                {art.name}
              </div>
            </button>
          ))}
        </div>

        <div className="mb-2.5">
          <label className="text-[11px] text-zinc-600 block mb-1">画像 URL（外部指定）</label>
          <div className="flex items-center gap-1.5">
            <input
              type="url"
              aria-label="背景画像 URL"
              value={urlDraft}
              placeholder="https://..."
              onChange={(e) => setUrlDraft(e.target.value)}
              onBlur={applyExternalUrl}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                if (e.key === 'Enter') {
                  e.preventDefault();
                  applyExternalUrl();
                }
              }}
              className="studio-input text-xs"
            />
            <button
              type="button"
              onClick={applyExternalUrl}
              className="px-2.5 py-1.5 rounded-lg border border-[#E5E5E2] bg-white hover:border-zinc-900 text-[11px] font-medium text-zinc-700 shrink-0"
            >
              適用
            </button>
          </div>
        </div>

        {value.image && (
          <div className="space-y-2.5 bg-[#F8F8F7] p-2.5 rounded-xl border border-[#E5E5E2]">
            <div>
              <label className="text-[11px] text-zinc-600 block mb-0.5">画像の名前</label>
              <input
                type="text"
                value={value.image.sourceName}
                onChange={(e) => patchImage({ sourceName: e.target.value })}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] text-zinc-600 block mb-0.5">画像の説明メモ</label>
              <input
                type="text"
                value={value.image.roleDescription}
                onChange={(e) => patchImage({ roleDescription: e.target.value })}
                className="studio-input text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-zinc-600 block mb-0.5">収まり方</label>
                <select
                  value={value.image.fit}
                  onChange={(e) => patchImage({ fit: e.target.value as 'cover' | 'contain' })}
                  className="studio-input text-xs"
                >
                  <option value="cover">枠いっぱいに広げる</option>
                  <option value="contain">全体を収める</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] text-zinc-600 block mb-0.5">スクロール</label>
                <select
                  value={value.image.attachment}
                  onChange={(e) => patchImage({ attachment: e.target.value as 'scroll' | 'fixed' })}
                  className="studio-input text-xs"
                >
                  <option value="scroll">画面と一緒に動く</option>
                  <option value="fixed">背後に固定する</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-zinc-600 mb-0.5">
                <span>画像の濃さ</span>
                <span>{Math.round(value.image.opacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={Math.round(value.image.opacity * 100)}
                onChange={(e) => patchImage({ opacity: Number(e.target.value) / 100 })}
                className="w-full accent-zinc-900"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-zinc-600 mb-0.5">
                <span>ぼかし</span>
                <span>{value.image.blur}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={24}
                value={value.image.blur}
                onChange={(e) => patchImage({ blur: Number(e.target.value) })}
                className="w-full accent-zinc-900"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-zinc-600 mb-0.5">
                <span>色フィルター・濃さ</span>
                <span>{Math.round(value.image.overlayOpacity * 100)}%</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={safeColorHex(value.image.overlayColor, '#0F172A')}
                  onChange={(e) => patchImage({ overlayColor: e.target.value })}
                  className="w-7 h-7 rounded border border-[#E5E5E2] cursor-pointer shrink-0"
                />
                <input
                  type="range"
                  min={0}
                  max={85}
                  value={Math.round(value.image.overlayOpacity * 100)}
                  onChange={(e) => patchImage({ overlayOpacity: Number(e.target.value) / 100 })}
                  className="w-full accent-zinc-900"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
