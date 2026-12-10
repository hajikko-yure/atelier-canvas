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
    id: 'm3-purple',
    name: 'M3E パープル',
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
    id: 'ocean-indigo',
    name: 'オーシャンブルー',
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
    id: 'forest-sage',
    name: 'セージフォレスト',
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
    id: 'coral-rose',
    name: 'コーラルローズ',
    primary: '#C93B6B',
    onPrimary: '#FFFFFF',
    primaryContainer: '#FFD9E3',
    onPrimaryContainer: '#3E001D',
    secondary: '#6B565E',
    secondaryContainer: '#F4E3E9',
    tertiary: '#6A4CE5',
    surface: '#FFF8FA',
    surfaceContainer: '#F9EEF2',
    surfaceContainerHigh: '#F2E3E9',
    text: '#22181C',
    textMuted: '#5B4950',
    border: '#E2CDD5',
  },
  {
    id: 'amber-sand',
    name: 'アンバークラフト',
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
    name: 'モノクローム墨',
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
    name: 'M3 Expressive',
    summary: 'トーナルカラーと豊かな角丸・弾力ある主役コンポーネント',
    defaultRadius: 'expressive',
    defaultMotion: 'expressive-spring',
    defaultBorder: 'none',
    defaultElevation: 'expressive',
    defaultFontPair: 'roboto-noto',
  },
  {
    id: 'minimal-editorial',
    name: 'エディトリアル',
    summary: '余白とタイポグラフィ、明朝×細い罫線で魅せる雑誌調',
    defaultRadius: 'sharp',
    defaultMotion: 'calm',
    defaultBorder: 'hairline',
    defaultElevation: 'flat',
    defaultFontPair: 'mincho-noto',
  },
  {
    id: 'bento-tech',
    name: 'Bento テック',
    summary: 'カードグリッド・精密な境界・高コントラストの情報整理',
    defaultRadius: 'balanced',
    defaultMotion: 'crisp',
    defaultBorder: 'hairline',
    defaultElevation: 'soft',
    defaultFontPair: 'grotesk-noto',
  },
  {
    id: 'glass-aurora',
    name: 'グラス＆オーロラ',
    summary: 'ぼかし透け感のあるサーフェスと有機的なグラデーション背景',
    defaultRadius: 'expressive',
    defaultMotion: 'smooth',
    defaultBorder: 'hairline',
    defaultElevation: 'soft',
    defaultFontPair: 'jakarta-noto',
  },
  {
    id: 'warm-craft',
    name: 'ウォームクラフト',
    summary: '紙・質感・優しい丸みのある温かな手触り',
    defaultRadius: 'balanced',
    defaultMotion: 'calm',
    defaultBorder: 'medium',
    defaultElevation: 'flat',
    defaultFontPair: 'jakarta-noto',
  },
  {
    id: 'bold-studio',
    name: 'ボールドスタジオ',
    summary: '太枠線とオフセット影で印象を残すグラフィック志向',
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
    description: '現代的で親しみやすいジオメトリック・サンセリフ',
  },
  {
    id: 'roboto-noto',
    name: 'Roboto × Noto Sans JP',
    headingFamily: '"Roboto", "Noto Sans JP", sans-serif',
    bodyFamily: '"Roboto", "Noto Sans JP", sans-serif',
    description: 'Material 3 Expressive 標準の明快なタイポグラフィ',
  },
  {
    id: 'mincho-noto',
    name: 'しっぽり明朝 × Noto Sans JP',
    headingFamily: '"Shippori Mincho", "Noto Sans JP", serif',
    bodyFamily: '"Noto Sans JP", sans-serif',
    description: '文化・編集・ブランドの世界観を深める明朝見出しペア',
  },
  {
    id: 'grotesk-noto',
    name: 'Space Grotesk × Noto Sans JP',
    headingFamily: '"Space Grotesk", "Noto Sans JP", sans-serif',
    bodyFamily: '"Noto Sans JP", sans-serif',
    description: 'デジタルプロダクト・スタジオ向けの個性ある見出し',
  },
  {
    id: 'mono-noto',
    name: 'JetBrains Mono × Noto Sans JP',
    headingFamily: '"JetBrains Mono", "Noto Sans JP", monospace',
    bodyFamily: '"Noto Sans JP", sans-serif',
    description: '開発者ツール・設計資料向けの等幅アクセント',
  },
];

export function getRadiusPx(scale: RadiusScale): { card: number; button: number; chip: number } {
  switch (scale) {
    case 'sharp':
      return { card: 4, button: 6, chip: 4 };
    case 'balanced':
      return { card: 14, button: 10, chip: 8 };
    case 'expressive':
      return { card: 24, button: 999, chip: 12 };
    case 'pill':
      return { card: 32, button: 999, chip: 999 };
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
