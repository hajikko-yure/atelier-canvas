import type { CSSProperties } from 'react';
import type { BackgroundConfig, BackgroundImageConfig, PatternKind } from '../types/studio';

export interface PatternMeta {
  id: PatternKind;
  name: string;
  description: string;
}

export const PATTERN_CATALOG: PatternMeta[] = [
  { id: 'none', name: 'なし', description: '模様なし（単色・グラデーションのみ）' },
  { id: 'dots', name: 'ドット', description: '等間隔の小さな水玉模様' },
  { id: 'grid', name: '方眼', description: '建築ノート・設計図のような方眼線' },
  { id: 'diagonal', name: '斜線', description: '軽やかな斜めストライプライン' },
  { id: 'waves', name: 'ウェーブ', description: 'やさしい波型の連続ライン' },
  { id: 'topography', name: '等高線', description: '地形図のような自然な等高線' },
  { id: 'checker', name: 'チェック', description: 'モダンなソフト市松模様' },
  { id: 'cross', name: 'クロス', description: '小さな＋印が整列するパターン' },
  { id: 'rings', name: 'リング', description: '重なり合う同心円の波紋' },
  { id: 'diamonds', name: 'ダイヤ', description: '繊細なひし形の幾何学格子' },
  { id: 'bricks', name: 'タイル', description: '交互に並ぶレンガ・タイル目地' },
  { id: 'noise', name: '紙の質感', description: '印刷物や和紙のような微細な粒状感' },
];

export interface BuiltinArtPreset {
  id: string;
  name: string;
  roleDescription: string;
  dataUrl: string;
}

function encodeSvg(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`;
}

export const BUILTIN_ART_PRESETS: BuiltinArtPreset[] = [
  {
    id: 'art-morning-mist',
    name: '朝霧のグラデ',
    roleDescription: '生成りと淡いセージ・スレートブルーに幾何学フレームが重なる層状の抽象グラフィック',
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
        <defs>
          <linearGradient id="mmbg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F7F7F2"/>
            <stop offset="55%" stop-color="#EAEFE9"/>
            <stop offset="100%" stop-color="#E1ECEB"/>
          </linearGradient>
          <linearGradient id="mm1" x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stop-color="#1B5E4A" stop-opacity="0.18"/>
            <stop offset="100%" stop-color="#5B8FA3" stop-opacity="0.14"/>
          </linearGradient>
          <linearGradient id="mm2" x1="0" y1="0" x2="1" y2="0.6">
            <stop offset="0%" stop-color="#89A89B" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#2D6A5B" stop-opacity="0.18"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="720" fill="url(#mmbg)"/>
        <g stroke="#1B5E4A" stroke-opacity="0.09" fill="none">
          <rect x="90" y="84" width="1020" height="552" rx="18" stroke-width="1.2"/>
          <line x1="90" y1="162" x2="1110" y2="162" stroke-width="1"/>
          <line x1="360" y1="162" x2="360" y2="636" stroke-width="1"/>
        </g>
        <rect x="132" y="206" width="186" height="108" rx="12" fill="#FFFFFF" fill-opacity="0.68" stroke="#1B5E4A" stroke-opacity="0.1"/>
        <rect x="156" y="232" width="84" height="10" rx="5" fill="#1B5E4A" fill-opacity="0.32"/>
        <rect x="156" y="256" width="132" height="8" rx="4" fill="#1B5E4A" fill-opacity="0.15"/>
        <rect x="408" y="206" width="654" height="378" rx="18" fill="#FFFFFF" fill-opacity="0.54" stroke="#1B5E4A" stroke-opacity="0.1"/>
        <circle cx="910" cy="240" r="145" fill="#D5E6DC" opacity="0.72"/>
        <path d="M0 440 C280 365 540 495 820 400 C990 342 1110 375 1200 355 L1200 720 L0 720 Z" fill="url(#mm1)"/>
        <path d="M0 555 C310 500 570 615 890 525 C1050 480 1130 510 1200 490 L1200 720 L0 720 Z" fill="url(#mm2)"/>
      </svg>
    `),
  },
  {
    id: 'art-warm-terracotta',
    name: 'テラコッタ造形',
    roleDescription: 'サンドベージュとテラコッタ・深いチャコールが調和する建築的なアーチ構成',
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
        <defs>
          <linearGradient id="wtbg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FAF6EF"/>
            <stop offset="100%" stop-color="#F1E3D2"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="720" fill="url(#wtbg)"/>
        <circle cx="860" cy="240" r="170" fill="#C85D43" opacity="0.82"/>
        <path d="M180 720 L180 390 A210 210 0 0 1 600 390 L600 720 Z" fill="#D5AE84" opacity="0.58"/>
        <path d="M470 720 L470 465 A165 165 0 0 1 800 465 L800 720 Z" fill="#2F3136" opacity="0.86"/>
        <circle cx="290" cy="200" r="46" fill="#E9C893"/>
        <line x1="120" y1="590" x2="1080" y2="590" stroke="#2F3136" stroke-opacity="0.14" stroke-width="1.5"/>
      </svg>
    `),
  },
  {
    id: 'art-night-grid',
    name: 'ナイトグリッド',
    roleDescription: '深紺のベースに精密な幾何学グリッドと控えめなシアン光条が走る背景ビジュアル',
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
        <defs>
          <radialGradient id="ng1" cx="25%" cy="22%" r="55%">
            <stop offset="0%" stop-color="#1D4ED8" stop-opacity="0.42"/>
            <stop offset="100%" stop-color="#090E1A" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="ng2" cx="82%" cy="74%" r="52%">
            <stop offset="0%" stop-color="#0EA5E9" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#090E1A" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="1200" height="720" fill="#090E1A"/>
        <rect width="1200" height="720" fill="url(#ng1)"/>
        <rect width="1200" height="720" fill="url(#ng2)"/>
        <g stroke="#38BDF8" stroke-opacity="0.14" fill="none">
          <rect x="180" y="120" width="840" height="480" stroke-width="1"/>
          <line x1="460" y1="120" x2="460" y2="600" stroke-width="1"/>
          <line x1="740" y1="120" x2="740" y2="600" stroke-width="1"/>
          <line x1="180" y1="360" x2="1020" y2="360" stroke-width="1"/>
          <circle cx="740" cy="360" r="140" stroke-width="1.5" stroke-opacity="0.22"/>
        </g>
      </svg>
    `),
  },
  {
    id: 'art-botanical-line',
    name: 'ボタニカルライン',
    roleDescription: '柔らかなセージグリーンに繊細な植物の曲線を描いた自然な背景ビジュアル',
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
        <rect width="1200" height="720" fill="#F0F5F1"/>
        <circle cx="940" cy="510" r="260" fill="#DBE8DD"/>
        <circle cx="240" cy="180" r="180" fill="#E3EDE2"/>
        <g stroke="#3B684B" stroke-opacity="0.36" stroke-width="2" fill="none">
          <path d="M180 720 C250 500 430 370 660 205"/>
          <path d="M350 470 C470 430 560 460 630 530"/>
          <path d="M460 360 C550 270 670 260 760 290"/>
          <path d="M880 720 C840 520 920 340 1080 180"/>
        </g>
      </svg>
    `),
  },
  {
    id: 'art-editorial-ink',
    name: '和紙と墨',
    roleDescription: '生成りの和紙調ベースに墨の円相と細い水平罫線を配した静謐なアート',
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
        <rect width="1200" height="720" fill="#F7F4ED"/>
        <circle cx="780" cy="360" r="200" fill="none" stroke="#1E1D1B" stroke-width="28" stroke-opacity="0.86" stroke-dasharray="940 120"/>
        <circle cx="320" cy="480" r="82" fill="#B84A39" fill-opacity="0.84"/>
        <line x1="90" y1="140" x2="1110" y2="140" stroke="#1E1D1B" stroke-opacity="0.15" stroke-width="1.2"/>
        <line x1="90" y1="580" x2="1110" y2="580" stroke="#1E1D1B" stroke-opacity="0.15" stroke-width="1.2"/>
      </svg>
    `),
  },
  {
    id: 'art-morning-glass',
    name: '朝の光とガラス',
    roleDescription: '澄んだ朝の空気のような淡いスカイブルーとミストの柔らかな光彩ビジュアル',
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
        <defs>
          <linearGradient id="mgbg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F2F7FC"/>
            <stop offset="100%" stop-color="#EDF4F6"/>
          </linearGradient>
          <radialGradient id="mg1" cx="30%" cy="35%" r="48%">
            <stop offset="0%" stop-color="#93C5FD" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#93C5FD" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="mg2" cx="76%" cy="62%" r="46%">
            <stop offset="0%" stop-color="#99F6E4" stop-opacity="0.38"/>
            <stop offset="100%" stop-color="#99F6E4" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="1200" height="720" fill="url(#mgbg)"/>
        <rect width="1200" height="720" fill="url(#mg1)"/>
        <rect width="1200" height="720" fill="url(#mg2)"/>
        <circle cx="740" cy="230" r="130" fill="#FFFFFF" fill-opacity="0.45"/>
      </svg>
    `),
  },
];

export function buildPatternDataUrl(
  kind: PatternKind,
  color: string,
  opacity: number,
  scale: number,
  rotation: number
): string | null {
  if (kind === 'none') return null;

  const s = Math.max(8, scale);
  const op = Math.max(0.02, Math.min(1, opacity));
  const rot = `rotate(${rotation} ${s / 2} ${s / 2})`;

  let inner = '';
  switch (kind) {
    case 'dots':
      inner = `<circle cx="${s / 2}" cy="${s / 2}" r="${Math.max(1.2, s * 0.085)}" fill="${color}" fill-opacity="${op}"/>`;
      break;
    case 'grid':
      inner = `<path d="M ${s} 0 L 0 0 0 ${s}" fill="none" stroke="${color}" stroke-opacity="${op}" stroke-width="${Math.max(1, s * 0.035)}"/>`;
      break;
    case 'diagonal':
      inner = `<path d="M -${s * 0.25} ${s * 0.25} l ${s * 0.5} -${s * 0.5} M 0 ${s} L ${s} 0 M ${s * 0.75} ${s * 1.25} l ${s * 0.5} -${s * 0.5}" stroke="${color}" stroke-opacity="${op}" stroke-width="${Math.max(1.2, s * 0.055)}"/>`;
      break;
    case 'waves':
      inner = `<path d="M 0 ${s * 0.5} Q ${s * 0.25} ${s * 0.2} ${s * 0.5} ${s * 0.5} T ${s} ${s * 0.5}" fill="none" stroke="${color}" stroke-opacity="${op}" stroke-width="${Math.max(1.2, s * 0.05)}"/>`;
      break;
    case 'topography': {
      const ds = s * 2;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ds}" height="${ds}" viewBox="0 0 ${ds} ${ds}">
        <g transform="rotate(${rotation} ${ds / 2} ${ds / 2})" fill="none" stroke="${color}" stroke-opacity="${op}" stroke-width="1.3">
          <path d="M0 ${ds * 0.25} C ${ds * 0.3} ${ds * 0.05}, ${ds * 0.7} ${ds * 0.45}, ${ds} ${ds * 0.25}"/>
          <path d="M0 ${ds * 0.58} C ${ds * 0.35} ${ds * 0.35}, ${ds * 0.65} ${ds * 0.8}, ${ds} ${ds * 0.58}"/>
          <path d="M0 ${ds * 0.88} C ${ds * 0.25} ${ds * 0.72}, ${ds * 0.75} ${ds * 1.02}, ${ds} ${ds * 0.88}"/>
          <ellipse cx="${ds * 0.5}" cy="${ds * 0.48}" rx="${ds * 0.24}" ry="${ds * 0.14}"/>
        </g>
      </svg>`;
      return encodeSvg(svg);
    }
    case 'checker':
      inner = `<rect x="0" y="0" width="${s / 2}" height="${s / 2}" fill="${color}" fill-opacity="${op}"/><rect x="${s / 2}" y="${s / 2}" width="${s / 2}" height="${s / 2}" fill="${color}" fill-opacity="${op}"/>`;
      break;
    case 'cross': {
      const c = s / 2;
      const arm = Math.max(2, s * 0.14);
      const sw = Math.max(1.2, s * 0.045);
      inner = `<path d="M ${c - arm} ${c} H ${c + arm} M ${c} ${c - arm} V ${c + arm}" stroke="${color}" stroke-opacity="${op}" stroke-width="${sw}" stroke-linecap="round"/>`;
      break;
    }
    case 'rings': {
      const c = s / 2;
      const sw = Math.max(1, s * 0.035);
      inner = `<circle cx="${c}" cy="${c}" r="${s * 0.42}" fill="none" stroke="${color}" stroke-opacity="${op}" stroke-width="${sw}"/><circle cx="${c}" cy="${c}" r="${s * 0.2}" fill="none" stroke="${color}" stroke-opacity="${op * 0.75}" stroke-width="${sw}"/>`;
      break;
    }
    case 'diamonds':
      inner = `<polygon points="${s / 2},2 ${s - 2},${s / 2} ${s / 2},${s - 2} 2,${s / 2}" fill="none" stroke="${color}" stroke-opacity="${op}" stroke-width="${Math.max(1, s * 0.04)}"/>`;
      break;
    case 'bricks':
      inner = `<path d="M 0 0 H ${s} M 0 ${s / 2} H ${s} M ${s / 2} 0 V ${s / 2} M 0 ${s / 2} V ${s} M ${s} ${s / 2} V ${s}" fill="none" stroke="${color}" stroke-opacity="${op}" stroke-width="${Math.max(1, s * 0.038)}"/>`;
      break;
    case 'noise': {
      const ns = Math.max(48, s * 2);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ns}" height="${ns}" viewBox="0 0 ${ns} ${ns}">
        <filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch"/></filter>
        <rect width="100%" height="100%" filter="url(#n)" opacity="${Math.min(0.45, op * 1.4)}"/>
      </svg>`;
      return encodeSvg(svg);
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><g transform="${rot}">${inner}</g></svg>`;
  return encodeSvg(svg);
}

export function getBaseBackgroundStyle(bg: BackgroundConfig): CSSProperties {
  if (bg.baseType === 'transparent') {
    return { backgroundColor: 'transparent' };
  }
  if (bg.baseType === 'solid') {
    return { backgroundColor: bg.solidColor };
  }
  if (bg.baseType === 'gradient') {
    return {
      backgroundImage: `linear-gradient(${bg.gradientAngle}deg, ${bg.gradientStart}, ${bg.gradientEnd})`,
    };
  }
  const [c1, c2, c3] = bg.meshColors;
  return {
    backgroundColor: bg.solidColor || c1,
    backgroundImage: [
      `radial-gradient(at 15% 20%, ${c1} 0px, transparent 58%)`,
      `radial-gradient(at 85% 18%, ${c2} 0px, transparent 54%)`,
      `radial-gradient(at 52% 85%, ${c3} 0px, transparent 60%)`,
    ].join(', '),
  };
}

export function getPatternLayerStyle(bg: BackgroundConfig): CSSProperties | null {
  const url = buildPatternDataUrl(
    bg.pattern,
    bg.patternColor,
    bg.patternOpacity,
    bg.patternScale,
    bg.patternRotation
  );
  if (!url) return null;
  const size =
    bg.pattern === 'topography'
      ? Math.max(16, bg.patternScale * 2)
      : bg.pattern === 'noise'
        ? Math.max(48, bg.patternScale * 2)
        : Math.max(8, bg.patternScale);

  return {
    backgroundImage: `url("${url}")`,
    backgroundRepeat: 'repeat',
    backgroundSize: `${size}px ${size}px`,
  };
}

export function getImageLayerStyle(img: BackgroundImageConfig): CSSProperties {
  return {
    backgroundImage: `url("${img.src}")`,
    backgroundSize: img.fit,
    backgroundPosition: img.position,
    backgroundRepeat: 'no-repeat',
    backgroundAttachment: img.attachment,
    opacity: img.opacity,
    filter: `blur(${img.blur}px) brightness(${img.brightness})`,
  };
}

export function describeBackgroundForPrompt(bg: BackgroundConfig, label: string): string[] {
  const lines: string[] = [];
  if (bg.baseType === 'transparent') {
    lines.push(`- ${label}ベース: 透明（ページ全体背景をそのまま透過）`);
  } else if (bg.baseType === 'solid') {
    lines.push(`- ${label}ベース: 単色 (${bg.solidColor})`);
  } else if (bg.baseType === 'gradient') {
    lines.push(`- ${label}ベース: 線形グラデーション (${bg.gradientAngle}deg, ${bg.gradientStart} -> ${bg.gradientEnd})`);
  } else {
    lines.push(`- ${label}ベース: 柔らかなメッシュグラデーション (ベース ${bg.solidColor} / 光色 ${bg.meshColors.join(', ')})`);
  }

  if (bg.pattern !== 'none') {
    const meta = PATTERN_CATALOG.find((p) => p.id === bg.pattern);
    lines.push(
      `- ${label}背景模様: ${meta?.name ?? bg.pattern}（色 ${bg.patternColor} / 不透明度 ${Math.round(bg.patternOpacity * 100)}% / スケール ${bg.patternScale}px / 角度 ${bg.patternRotation}deg）`
    );
  }

  if (bg.image) {
    const img = bg.image;
    lines.push(
      `- ${label}背景画像: 「${img.sourceName || '指定画像'}」（${img.roleDescription || '背景ビジュアル'}） / 配置 ${img.fit}・${img.position} / 不透明度 ${Math.round(img.opacity * 100)}% / ぼかし ${img.blur}px / 明度 ${Math.round(img.brightness * 100)}% / スクロール ${img.attachment === 'fixed' ? '固定' : '通常追従'}`
    );
    if (img.overlayOpacity > 0) {
      lines.push(
        `- ${label}画像オーバーレイ: ${img.overlayColor}（不透明度 ${Math.round(img.overlayOpacity * 100)}%、可読性確保のため重ねる）`
      );
    }
  }
  return lines;
}
