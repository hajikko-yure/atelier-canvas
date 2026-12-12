import type {
  BackgroundConfig,
  ColorPalette,
  FontPairId,
  MotionFeel,
  RadiusScale,
  StylePresetId,
  ThemeConfig,
} from '../types/studio';

export const COLOR_PALETTES: ColorPalette[] = [
  {
    id: 'forest-ink',
    name: 'フォレスト墨',
    primary: '#1B5E4A',
    onPrimary: '#FFFFFF',
    primaryContainer: '#D8EFE5',
    onPrimaryContainer: '#0B2E23',
    secondary: '#4F5D55',
    secondaryContainer: '#E5ECE8',
    tertiary: '#8A5A3B',
    surface: '#FAFAF8',
    surfaceContainer: '#F2F3EF',
    surfaceContainerHigh: '#E7EAE3',
    text: '#141413',
    textMuted: '#52544F',
    border: '#DFDFDA',
  },
  {
    id: 'ocean-indigo',
    name: 'クリアブルー',
    primary: '#1E5EFF',
    onPrimary: '#FFFFFF',
    primaryContainer: '#DCE6FF',
    onPrimaryContainer: '#001A5C',
    secondary: '#4C5C78',
    secondaryContainer: '#E3EAF8',
    tertiary: '#008B8B',
    surface: '#F8FAFF',
    surfaceContainer: '#EEF3FB',
    surfaceContainerHigh: '#E4ECF7',
    text: '#0F172A',
    textMuted: '#475569',
    border: '#CBD5E1',
  },
  {
    id: 'm3-purple',
    name: 'M3 パープル',
    primary: '#6750A4',
    onPrimary: '#FFFFFF',
    primaryContainer: '#EADDFF',
    onPrimaryContainer: '#21005D',
    secondary: '#625B71',
    secondaryContainer: '#E8DEF8',
    tertiary: '#7D5260',
    surface: '#FEF7FF',
    surfaceContainer: '#F3EDF7',
    surfaceContainerHigh: '#ECE6F0',
    text: '#1D1B20',
    textMuted: '#49454F',
    border: '#CAC4D0',
  },
  {
    id: 'warm-terracotta',
    name: 'テラコッタ',
    primary: '#B84A39',
    onPrimary: '#FFFFFF',
    primaryContainer: '#FBE1DB',
    onPrimaryContainer: '#431109',
    secondary: '#6F584F',
    secondaryContainer: '#F1E5DF',
    tertiary: '#C98A2C',
    surface: '#FCF8F4',
    surfaceContainer: '#F6EFE8',
    surfaceContainerHigh: '#EDE3DA',
    text: '#241B17',
    textMuted: '#63534B',
    border: '#DFD2C7',
  },
  {
    id: 'forest-sage',
    name: 'セージグリーン',
    primary: '#2E6B4E',
    onPrimary: '#FFFFFF',
    primaryContainer: '#D4EEDF',
    onPrimaryContainer: '#09291B',
    secondary: '#526358',
    secondaryContainer: '#DCE8DF',
    tertiary: '#8C6239',
    surface: '#F6FAF7',
    surfaceContainer: '#EBF2ED',
    surfaceContainerHigh: '#E1ECE5',
    text: '#16211A',
    textMuted: '#44544A',
    border: '#C5D5CA',
  },
  {
    id: 'amber-sand',
    name: 'サンドアンバー',
    primary: '#9C5C00',
    onPrimary: '#FFFFFF',
    primaryContainer: '#FFDFBA',
    onPrimaryContainer: '#311900',
    secondary: '#6B5C49',
    secondaryContainer: '#F3E7D8',
    tertiary: '#386A5C',
    surface: '#FBF9F5',
    surfaceContainer: '#F3EEE5',
    surfaceContainerHigh: '#EAE3D6',
    text: '#1F1B16',
    textMuted: '#5C5347',
    border: '#D8CEBF',
  },
  {
    id: 'midnight-cyan',
    name: 'ナイトシアン',
    primary: '#38BDF8',
    onPrimary: '#082F49',
    primaryContainer: '#164E63',
    onPrimaryContainer: '#E0F2FE',
    secondary: '#94A3B8',
    secondaryContainer: '#1E293B',
    tertiary: '#A78BFA',
    surface: '#0B1120',
    surfaceContainer: '#111827',
    surfaceContainerHigh: '#1E293B',
    text: '#F8FAFC',
    textMuted: '#94A3B8',
    border: '#334155',
  },
  {
    id: 'mono-ink',
    name: 'モノクローム',
    primary: '#18181B',
    onPrimary: '#FFFFFF',
    primaryContainer: '#E4E4E7',
    onPrimaryContainer: '#09090B',
    secondary: '#52525B',
    secondaryContainer: '#F4F4F5',
    tertiary: '#B84A39',
    surface: '#FAFAFA',
    surfaceContainer: '#F4F4F5',
    surfaceContainerHigh: '#E4E4E7',
    text: '#09090B',
    textMuted: '#52525B',
    border: '#D4D4D8',
  },
];

export interface StylePresetMeta {
  id: StylePresetId;
  name: string;
  summary: string;
  defaultRadius: RadiusScale;
  defaultMotion: MotionFeel;
  defaultBorder: ThemeConfig['borderStrength'];
  defaultElevation: ThemeConfig['elevationStyle'];
  defaultFontPair: FontPairId;
}

export const STYLE_PRESETS: StylePresetMeta[] = [
  {
    id: 'm3-expressive',
    name: 'やわらかモダン',
    summary: '丸みと優しい塗りの親しみやすい形',
    defaultRadius: 'expressive',
    defaultMotion: 'expressive-spring',
    defaultBorder: 'hairline',
    defaultElevation: 'soft',
    defaultFontPair: 'jakarta-noto',
  },
  {
    id: 'minimal-editorial',
    name: '雑誌・読み物',
    summary: '広い余白と明朝体、細い線の構成',
    defaultRadius: 'sharp',
    defaultMotion: 'calm',
    defaultBorder: 'hairline',
    defaultElevation: 'flat',
    defaultFontPair: 'mincho-noto',
  },
  {
    id: 'bento-tech',
    name: 'シャープ整理',
    summary: '整然としたカードと数字レイアウト',
    defaultRadius: 'balanced',
    defaultMotion: 'crisp',
    defaultBorder: 'hairline',
    defaultElevation: 'soft',
    defaultFontPair: 'grotesk-noto',
  },
  {
    id: 'glass-aurora',
    name: '透明ガラス',
    summary: '背景が透ける軽やかなすりガラス調',
    defaultRadius: 'expressive',
    defaultMotion: 'smooth',
    defaultBorder: 'hairline',
    defaultElevation: 'soft',
    defaultFontPair: 'jakarta-noto',
  },
  {
    id: 'warm-craft',
    name: 'クラフト質感',
    summary: '紙や布のような落ち着いた手触り',
    defaultRadius: 'balanced',
    defaultMotion: 'calm',
    defaultBorder: 'medium',
    defaultElevation: 'flat',
    defaultFontPair: 'jakarta-noto',
  },
  {
    id: 'bold-studio',
    name: 'グラフィック',
    summary: 'くっきりした枠線と影の強い印象',
    defaultRadius: 'sharp',
    defaultMotion: 'crisp',
    defaultBorder: 'bold',
    defaultElevation: 'hard-offset',
    defaultFontPair: 'grotesk-noto',
  },
];

export const FONT_PAIRS: {
  id: FontPairId;
  name: string;
  headingFamily: string;
  bodyFamily: string;
  description: string;
}[] = [
  {
    id: 'jakarta-noto',
    name: 'Jakarta × Noto Sans JP',
    headingFamily: '"Plus Jakarta Sans", "Noto Sans JP", sans-serif',
    bodyFamily: '"Noto Sans JP", "Plus Jakarta Sans", sans-serif',
    description: '読みやすく洗練されたモダン・サンセリフ',
  },
  {
    id: 'roboto-noto',
    name: 'Roboto × Noto Sans JP',
    headingFamily: '"Roboto", "Noto Sans JP", sans-serif',
    bodyFamily: '"Roboto", "Noto Sans JP", sans-serif',
    description: 'アプリにも Web にも馴染む明快な書体',
  },
  {
    id: 'mincho-noto',
    name: 'しっぽり明朝 × Noto Sans JP',
    headingFamily: '"Shippori Mincho", "Noto Sans JP", serif',
    bodyFamily: '"Noto Sans JP", sans-serif',
    description: '文化・編集・ブランド向けの落ち着いた明朝体',
  },
  {
    id: 'grotesk-noto',
    name: 'Space Grotesk × Noto Sans JP',
    headingFamily: '"Space Grotesk", "Noto Sans JP", sans-serif',
    bodyFamily: '"Noto Sans JP", sans-serif',
    description: 'プロダクト・技術サービス向けのシャープな書体',
  },
  {
    id: 'mono-noto',
    name: 'JetBrains Mono × Noto Sans JP',
    headingFamily: '"JetBrains Mono", "Noto Sans JP", monospace',
    bodyFamily: '"Noto Sans JP", sans-serif',
    description: '設計資料や開発者向けツールの等幅アクセント',
  },
];

export function getRadiusPx(scale: RadiusScale): { card: number; button: number; chip: number } {
  switch (scale) {
    case 'sharp':
      return { card: 4, button: 6, chip: 4 };
    case 'balanced':
      return { card: 14, button: 10, chip: 8 };
    case 'expressive':
      return { card: 20, button: 999, chip: 12 };
    case 'pill':
      return { card: 28, button: 999, chip: 999 };
    default:
      return { card: 20, button: 999, chip: 12 };
  }
}

export function createDefaultPageBackground(palette: ColorPalette): BackgroundConfig {
  return {
    baseType: 'solid',
    solidColor: palette.surface,
    gradientStart: palette.surface,
    gradientEnd: palette.primaryContainer,
    gradientAngle: 145,
    meshColors: [palette.primaryContainer, palette.secondaryContainer, palette.surface],
    pattern: 'dots',
    patternColor: palette.primary,
    patternOpacity: 0.08,
    patternScale: 24,
    patternRotation: 0,
    image: null,
  };
}

export function createTransparentBackground(palette: ColorPalette): BackgroundConfig {
  return {
    baseType: 'transparent',
    solidColor: palette.surfaceContainer,
    gradientStart: palette.primaryContainer,
    gradientEnd: palette.secondaryContainer,
    gradientAngle: 135,
    meshColors: [palette.primaryContainer, palette.secondaryContainer, palette.surfaceContainerHigh],
    pattern: 'none',
    patternColor: palette.primary,
    patternOpacity: 0.1,
    patternScale: 24,
    patternRotation: 0,
    image: null,
  };
}

export function createDefaultTheme(): ThemeConfig {
  const palette = COLOR_PALETTES[0];
  return {
    stylePreset: 'm3-expressive',
    paletteId: palette.id,
    colors: { ...palette },
    fontPair: 'jakarta-noto',
    radiusScale: 'expressive',
    motionFeel: 'expressive-spring',
    borderStrength: 'hairline',
    elevationStyle: 'soft',
    darkSurface: false,
  };
}
