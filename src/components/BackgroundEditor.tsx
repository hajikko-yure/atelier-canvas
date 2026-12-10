import React, { useRef } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { BUILTIN_ART_PRESETS, PATTERN_CATALOG, buildPatternDataUrl } from '../data/patterns';
import type { BackgroundConfig, BackgroundImageConfig, PatternKind } from '../types/studio';

interface BackgroundEditorProps {
  value: BackgroundConfig;
  allowTransparent?: boolean;
  onChange: (next: BackgroundConfig) => void;
}

export const BackgroundEditor: React.FC<BackgroundEditorProps> = ({
  value,
  allowTransparent = false,
  onChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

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
        <div className="grid grid-cols-4 gap-1 bg-slate-100 p-1 rounded-xl">
          {baseTypes.map((bt) => (
            <button
              key={bt.id}
              type="button"
              onClick={() => patch({ baseType: bt.id })}
              className={`py-1.5 text-xs font-medium rounded-lg transition-colors ${
                value.baseType === bt.id
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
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
              value={value.solidColor}
              onChange={(e) => patch({ solidColor: e.target.value })}
              className="w-8 h-8 rounded-lg border border-slate-200 cursor-pointer"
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
                  value={value.gradientStart}
                  onChange={(e) => patch({ gradientStart: e.target.value })}
                  className="w-7 h-7 rounded border border-slate-200 cursor-pointer shrink-0"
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
                  value={value.gradientEnd}
                  onChange={(e) => patch({ gradientEnd: e.target.value })}
                  className="w-7 h-7 rounded border border-slate-200 cursor-pointer shrink-0"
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
              <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                <span>角度</span>
                <span>{value.gradientAngle}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                value={value.gradientAngle}
                onChange={(e) => patch({ gradientAngle: Number(e.target.value) })}
                className="w-full accent-indigo-600"
              />
            </div>
          </div>
        )}

        {value.baseType === 'mesh' && (
          <div className="mt-2.5 space-y-2">
            <div className="text-[11px] text-slate-500">ベース色 + 3つの発光スポット色</div>
            <div className="grid grid-cols-4 gap-2">
              <label className="flex flex-col items-center gap-1 text-[10px] text-slate-500">
                <input
                  type="color"
                  value={value.solidColor}
                  onChange={(e) => patch({ solidColor: e.target.value })}
                  className="w-8 h-8 rounded-lg border border-slate-200 cursor-pointer"
                />
                ベース
              </label>
              {value.meshColors.map((mc, idx) => (
                <label key={idx} className="flex flex-col items-center gap-1 text-[10px] text-slate-500">
                  <input
                    type="color"
                    value={mc}
                    onChange={(e) => {
                      const next = [...value.meshColors] as [string, string, string];
                      next[idx] = e.target.value;
                      patch({ meshColors: next });
                    }}
                    className="w-8 h-8 rounded-lg border border-slate-200 cursor-pointer"
                  />
                  光 {idx + 1}
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 背景模様（SVGパターン） */}
      <div className="pt-2 border-t border-slate-200">
        <div className="flex items-center justify-between mb-2">
          <label className="studio-label mb-0">背景の模様（パターン）</label>
          {value.pattern !== 'none' && (
            <button
              type="button"
              onClick={() => patch({ pattern: 'none' })}
              className="text-[11px] text-slate-500 hover:text-rose-600"
            >
              クリア
            </button>
          )}
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {PATTERN_CATALOG.map((pat) => {
            const previewUrl = buildPatternDataUrl(pat.id as PatternKind, '#4F46E5', 0.35, 18, 0);
            const active = value.pattern === pat.id;
            return (
              <button
                key={pat.id}
                type="button"
                title={pat.description}
                onClick={() => patch({ pattern: pat.id })}
                className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border text-center transition-all ${
                  active
                    ? 'border-indigo-600 bg-indigo-50/70 text-indigo-800'
                    : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'
                }`}
              >
                <div
                  className="w-full h-7 rounded-md border border-slate-200/80 bg-slate-50"
                  style={
                    previewUrl
                      ? {
                          backgroundImage: `url("${previewUrl}")`,
                          backgroundRepeat: 'repeat',
                          backgroundSize: pat.id === 'topography' || pat.id === 'noise' ? '36px 36px' : '18px 18px',
                        }
                      : undefined
                  }
                />
                <span className="text-[10px] leading-tight truncate w-full">{pat.name}</span>
              </button>
            );
          })}
        </div>

        {value.pattern !== 'none' && (
          <div className="mt-3 space-y-2.5 bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-600 w-14 shrink-0">模様の色</span>
              <input
                type="color"
                value={value.patternColor}
                onChange={(e) => patch({ patternColor: e.target.value })}
                className="w-7 h-7 rounded border border-slate-200 cursor-pointer shrink-0"
              />
              <input
                type="text"
                value={value.patternColor}
                onChange={(e) => patch({ patternColor: e.target.value })}
                className="studio-input font-mono text-xs"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                <span>濃さ（不透明度）</span>
                <span>{Math.round(value.patternOpacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={2}
                max={60}
                value={Math.round(value.patternOpacity * 100)}
                onChange={(e) => patch({ patternOpacity: Number(e.target.value) / 100 })}
                className="w-full accent-indigo-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                <span>模様サイズ</span>
                <span>{value.patternScale}px</span>
              </div>
              <input
                type="range"
                min={10}
                max={80}
                value={value.patternScale}
                onChange={(e) => patch({ patternScale: Number(e.target.value) })}
                className="w-full accent-indigo-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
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
                className="w-full accent-indigo-600"
              />
            </div>
          </div>
        )}
      </div>

      {/* 背景画像 */}
      <div className="pt-2 border-t border-slate-200">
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
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/50 text-indigo-700 text-xs font-medium hover:bg-indigo-50 transition-colors"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            画像ファイルをアップロード
          </button>
        </div>

        <div className="text-[11px] text-slate-500 mb-1.5">内蔵アートからすぐ適用</div>
        <div className="grid grid-cols-3 gap-1.5 mb-2.5">
          {BUILTIN_ART_PRESETS.map((art) => (
            <button
              key={art.id}
              type="button"
              onClick={() => setPresetArt(art.id)}
              className={`group rounded-lg overflow-hidden border text-left transition-all ${
                value.image?.sourceName === art.name
                  ? 'border-indigo-600 ring-1 ring-indigo-500'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div
                className="h-9 w-full bg-cover bg-center"
                style={{ backgroundImage: `url("${art.dataUrl}")` }}
              />
              <div className="px-1.5 py-1 text-[10px] text-slate-700 truncate bg-white">
                {art.name}
              </div>
            </button>
          ))}
        </div>

        {!value.image ? (
          <div>
            <input
              type="url"
              placeholder="または画像 URL (https://...) を貼り付け"
              onBlur={(e) => {
                const url = e.target.value.trim();
                if (!url) return;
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
              }}
              className="studio-input text-xs"
            />
          </div>
        ) : (
          <div className="space-y-2.5 bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
            <div>
              <label className="text-[11px] text-slate-600 block mb-0.5">画像ソース名（プロンプト出力用）</label>
              <input
                type="text"
                value={value.image.sourceName}
                onChange={(e) => patchImage({ sourceName: e.target.value })}
                className="studio-input text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-600 block mb-0.5">画像の構図・役割メモ（AIへの指示）</label>
              <input
                type="text"
                value={value.image.roleDescription}
                onChange={(e) => patchImage({ roleDescription: e.target.value })}
                className="studio-input text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-slate-600 block mb-0.5">配置</label>
                <select
                  value={value.image.fit}
                  onChange={(e) => patchImage({ fit: e.target.value as 'cover' | 'contain' })}
                  className="studio-input text-xs"
                >
                  <option value="cover">全面カバー (cover)</option>
                  <option value="contain">全体収める (contain)</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] text-slate-600 block mb-0.5">スクロール</label>
                <select
                  value={value.image.attachment}
                  onChange={(e) => patchImage({ attachment: e.target.value as 'scroll' | 'fixed' })}
                  className="studio-input text-xs"
                >
                  <option value="scroll">通常追従</option>
                  <option value="fixed">固定 (パララックス風)</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                <span>画像不透明度</span>
                <span>{Math.round(value.image.opacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={Math.round(value.image.opacity * 100)}
                onChange={(e) => patchImage({ opacity: Number(e.target.value) / 100 })}
                className="w-full accent-indigo-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                <span>ぼかし (Blur)</span>
                <span>{value.image.blur}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={24}
                value={value.image.blur}
                onChange={(e) => patchImage({ blur: Number(e.target.value) })}
                className="w-full accent-indigo-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                <span>オーバーレイ色・濃さ</span>
                <span>{Math.round(value.image.overlayOpacity * 100)}%</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={value.image.overlayColor}
                  onChange={(e) => patchImage({ overlayColor: e.target.value })}
                  className="w-7 h-7 rounded border border-slate-200 cursor-pointer shrink-0"
                />
                <input
                  type="range"
                  min={0}
                  max={85}
                  value={Math.round(value.image.overlayOpacity * 100)}
                  onChange={(e) => patchImage({ overlayOpacity: Number(e.target.value) / 100 })}
                  className="w-full accent-indigo-600"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
