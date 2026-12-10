import type { CSSProperties } from 'react';
import type { BackgroundConfig, BackgroundImageConfig, PatternKind } from '../types/studio';

export interface PatternMeta {
  id: PatternKind;
  name: string;
  description: string;
}

export const PATTERN_CATALOG: PatternMeta[] = [
  { id: 'none', name: 'なし', description: '模様なし（単色・グラデのみ）' },
  { id: 'dots', name: 'ドット', description: '等間隔の精密な水玉・ドットマトリクス' },
  { id: 'grid', name: '方眼グリッド', description: '設計図・建築ノート風の方眼線' },
  { id: 'diagonal', name: '斜線ストライプ', description: '45度の軽やかな斜線ライン' },
  { id: 'waves', name: 'ウェーブ', description: '有機的な波形の連続ライン' },
  { id: 'topography', name: '等高線', description: '地形図のようなオーガニックな等高線' },
  { id: 'checker', name: '市松チェック', description: 'モダンなソフト市松模様' },
  { id: 'cross', name: 'クロスプラス', description: '小さな＋マークが並ぶテクニカル模様' },
  { id: 'rings', name: '同心円リング', description: '重なり合う波紋・円弧のパターン' },
  { id: 'diamonds', name: 'ダイヤ幾何学', description: '繊細なひし形格子パターン' },
  { id: 'bricks', name: 'ブロック目地', description: 'オフセット配置のタイル目地' },
  { id: 'noise', name: '紙・粒子ノイズ', description: '印刷物や和紙のような微細な粒状質感' },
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
    id: 'art-aurora-hills',
    name: 'オーロラ丘陵',
    roleDescription: '柔らかな紫と青緑が重なり合う抽象的な丘陵グラデーショングラフィック',
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F5EEFF"/>
            <stop offset="50%" stop-color="#E5E9FF"/>
            <stop offset="100%" stop-color="#E1F7F4"/>
          </linearGradient>
          <linearGradient id="h1" x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stop-color="#7F56D9" stop-opacity="0.48"/>
            <stop offset="100%" stop-color="#38BDF8" stop-opacity="0.32"/>
          </linearGradient>
          <linearGradient id="h2" x1="0" y1="0" x2="1" y2="0.5">
            <stop offset="0%" stop-color="#EC4899" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="#6366F1" stop-opacity="0.42"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="720" fill="url(#bg)"/>
        <circle cx="920" cy="170" r="220" fill="#DDD6FE" opacity="0.7"/>
        <path d="M0 440 C260 320 480 560 760 410 C980 290 1100 370 1200 340 L1200 720 L0 720 Z" fill="url(#h1)"/>
        <path d="M0 540 C290 470 540 640 860 510 C1040 440 1140 500 1200 470 L1200 720 L0 720 Z" fill="url(#h2)"/>
      </svg>
    `),
  },
  {
    id: 'art-warm-terracotta',
    name: 'サンセット造形',
    roleDescription: '温かみのあるテラコッタとサンドベージュの幾何学アーチアート',
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
        <defs>
          <linearGradient id="wbg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FBF6EE"/>
            <stop offset="100%" stop-color="#F4E3D0"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="720" fill="url(#wbg)"/>
        <circle cx="840" cy="260" r="190" fill="#E07A5F" opacity="0.82"/>
        <path d="M180 720 L180 390 A210 210 0 0 1 600 390 L600 720 Z" fill="#D4A373" opacity="0.55"/>
        <path d="M460 720 L460 470 A170 170 0 0 1 800 470 L800 720 Z" fill="#3D405B" opacity="0.78"/>
        <circle cx="310" cy="210" r="56" fill="#F2CC8F"/>
      </svg>
    `),
  },
  {
    id: 'art-dark-prism',
    name: 'ナイトプリズム',
    roleDescription: '深宇宙のようなダークトーンにシアンとバイオレットの光条が走るテック背景',
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
        <defs>
          <radialGradient id="g1" cx="25%" cy="25%" r="55%">
            <stop offset="0%" stop-color="#6366F1" stop-opacity="0.55"/>
            <stop offset="100%" stop-color="#0B0F1A" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="g2" cx="80%" cy="70%" r="55%">
            <stop offset="0%" stop-color="#06B6D4" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#0B0F1A" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="1200" height="720" fill="#0B0F1A"/>
        <rect width="1200" height="720" fill="url(#g1)"/>
        <rect width="1200" height="720" fill="url(#g2)"/>
        <g stroke="#94A3B8" stroke-opacity="0.16" fill="none">
          <polygon points="600,110 920,560 280,560" stroke-width="2"/>
          <polygon points="600,190 830,520 370,520" stroke-width="1.5"/>
          <line x1="120" y1="620" x2="1080" y2="120" stroke-width="1"/>
        </g>
      </svg>
    `),
  },
  {
    id: 'art-botanical-sage',
    name: 'セージボタニカル',
    roleDescription: '落ち着いたセージグリーンに有機的な葉脈ラインを描いたナチュラル背景',
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
        <rect width="1200" height="720" fill="#EEF4EF"/>
        <circle cx="960" cy="520" r="280" fill="#D5E5D7"/>
        <circle cx="240" cy="180" r="190" fill="#DCEAD8"/>
        <g stroke="#4B7458" stroke-opacity="0.35" stroke-width="2.5" fill="none">
          <path d="M180 720 C240 500 420 380 650 220"/>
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
    roleDescription: '生成りの和紙調ベースに大胆な墨色の円と余白を配したエディトリアルグラフィック',
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
        <rect width="1200" height="720" fill="#F7F4ED"/>
        <circle cx="780" cy="360" r="210" fill="none" stroke="#1E1D1B" stroke-width="34" stroke-opacity="0.86" stroke-dasharray="980 120"/>
        <circle cx="320" cy="480" r="95" fill="#B84A39" fill-opacity="0.82"/>
        <line x1="90" y1="140" x2="1110" y2="140" stroke="#1E1D1B" stroke-opacity="0.16" stroke-width="1.5"/>
        <line x1="90" y1="580" x2="1110" y2="580" stroke="#1E1D1B" stroke-opacity="0.16" stroke-width="1.5"/>
      </svg>
    `),
  },
  {
    id: 'art-glass-bubbles',
    name: 'フロストスフィア',
    roleDescription: 'パステルブルーとラベンダーの半透明スフィアが浮かぶクリーンな抽象アート',
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
        <defs>
          <linearGradient id="gb" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F0F7FF"/>
            <stop offset="100%" stop-color="#F6F0FF"/>
          </linearGradient>
          <linearGradient id="sp1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#60A5FA" stop-opacity="0.65"/>
            <stop offset="100%" stop-color="#A78BFA" stop-opacity="0.35"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="720" fill="url(#gb)"/>
        <circle cx="360" cy="300" r="190" fill="url(#sp1)"/>
        <circle cx="780" cy="410" r="240" fill="#C4B5FD" fill-opacity="0.4"/>
        <circle cx="660" cy="190" r="90" fill="#93C5FD" fill-opacity="0.5"/>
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
  // mesh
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
    lines.push(`- ${label}ベース: メッシュ/オーロラグラデーション (ベース ${bg.solidColor} / 発光色 ${bg.meshColors.join(', ')})`);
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
      `- ${label}背景画像: 「${img.sourceName || '指定画像'}」（${img.roleDescription || '背景ビジュアル'}） / 配置 ${img.fit}・${img.position} / 不透明度 ${Math.round(img.opacity * 100)}% / ぼかし ${img.blur}px / 明度 ${Math.round(img.brightness * 100)}% / スクロール ${img.attachment === 'fixed' ? '固定(パララックス風)' : '通常追従'}`
    );
    if (img.overlayOpacity > 0) {
      lines.push(
        `- ${label}画像オーバーレイ: ${img.overlayColor}（不透明度 ${Math.round(img.overlayOpacity * 100)}%、可読性確保のため重ねる）`
      );
    }
  }
  return lines;
}
