export type DeviceViewport = 'desktop' | 'tablet' | 'mobile';

export type PatternKind =
  | 'none'
  | 'dots'
  | 'grid'
  | 'diagonal'
  | 'waves'
  | 'topography'
  | 'checker'
  | 'cross'
  | 'rings'
  | 'diamonds'
  | 'bricks'
  | 'noise';

export type BackgroundBaseType = 'transparent' | 'solid' | 'gradient' | 'mesh';

export interface BackgroundImageConfig {
  src: string;
  sourceName: string;
  roleDescription: string;
  fit: 'cover' | 'contain';
  position: 'center' | 'top' | 'bottom' | 'left' | 'right';
  opacity: number;
  blur: number;
  brightness: number;
  overlayColor: string;
  overlayOpacity: number;
  attachment: 'scroll' | 'fixed';
}

export interface BackgroundConfig {
  baseType: BackgroundBaseType;
  solidColor: string;
  gradientStart: string;
  gradientEnd: string;
  gradientAngle: number;
  meshColors: [string, string, string];
  pattern: PatternKind;
  patternColor: string;
  patternOpacity: number;
  patternScale: number;
  patternRotation: number;
  image: BackgroundImageConfig | null;
}

export type StylePresetId =
  | 'm3-expressive'
  | 'minimal-editorial'
  | 'bento-tech'
  | 'glass-aurora'
  | 'warm-craft'
  | 'bold-studio';

export type RadiusScale = 'sharp' | 'balanced' | 'expressive' | 'pill';

export type MotionFeel = 'smooth' | 'expressive-spring' | 'crisp' | 'calm';

export type FontPairId =
  | 'jakarta-noto'
  | 'roboto-noto'
  | 'mincho-noto'
  | 'grotesk-noto'
  | 'mono-noto';

export interface ColorPalette {
  id: string;
  name: string;
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  secondaryContainer: string;
  tertiary: string;
  surface: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  text: string;
  textMuted: string;
  border: string;
}

export interface ThemeConfig {
  stylePreset: StylePresetId;
  paletteId: string;
  colors: ColorPalette;
  fontPair: FontPairId;
  radiusScale: RadiusScale;
  motionFeel: MotionFeel;
  borderStrength: 'none' | 'hairline' | 'medium' | 'bold';
  elevationStyle: 'flat' | 'soft' | 'expressive' | 'hard-offset';
  darkSurface: boolean;
}

export type ElementKind =
  | 'm3-top-app-bar'
  | 'm3-nav-bar'
  | 'm3-button'
  | 'm3-button-group'
  | 'm3-fab'
  | 'm3-chip-group'
  | 'm3-search-bar'
  | 'm3-tabs'
  | 'm3-card'
  | 'm3-list'
  | 'm3-input'
  | 'm3-switch'
  | 'm3-slider'
  | 'm3-progress'
  | 'm3-snackbar'
  | 'web-eyebrow-heading'
  | 'web-paragraph'
  | 'web-image'
  | 'web-bento-card'
  | 'web-stat-row'
  | 'web-pricing-card'
  | 'web-quote'
  | 'web-faq'
  | 'web-footer'
  | 'web-spacer';

export interface ElementStyleOverride {
  colSpan?: 1 | 2 | 3 | 4;
  textAlign?: 'left' | 'center' | 'right';
  padding?: number;
  radius?: number;
  bgColor?: string;
  bgGradient?: string;
  textColor?: string;
  borderColor?: string;
  borderWidth?: number;
  shadow?: 'inherit' | 'none' | 'soft' | 'medium' | 'expressive' | 'hard';
  backdropBlur?: number;
  opacity?: number;
  offsetX?: number;
  offsetY?: number;
  rotation?: number;
  zIndex?: number;
  fontScale?: number;
}

export interface CanvasElement {
  id: string;
  kind: ElementKind;
  label: string;
  props: Record<string, any>;
  style: ElementStyleOverride;
}

export type SectionLayout =
  | 'stack'
  | 'grid-2'
  | 'grid-3'
  | 'grid-4'
  | 'split-left'
  | 'split-right'
  | 'bento'
  | 'mobile-frame';

export type DividerKind = 'none' | 'wave' | 'diagonal' | 'curve';

export interface SectionBlock {
  id: string;
  name: string;
  roleNote: string;
  layout: SectionLayout;
  contentWidth: 'narrow' | 'medium' | 'wide' | 'full';
  paddingY: number;
  paddingX: number;
  gap: number;
  surfaceStyle: 'transparent' | 'card' | 'glass' | 'tonal' | 'bordered';
  cardRadius: number;
  background: BackgroundConfig;
  dividerTop: DividerKind;
  dividerBottom: DividerKind;
  elements: CanvasElement[];
}

export interface ProjectDocument {
  id: string;
  title: string;
  siteConcept: string;
  theme: ThemeConfig;
  pageBackground: BackgroundConfig;
  sections: SectionBlock[];
  includeMultiPageRule: boolean;
  customNotes: string;
  updatedAt: string;
}

export type AiProviderKind = 'openai-compatible' | 'gemini' | 'anthropic';

export interface AiSettings {
  provider: AiProviderKind;
  baseUrl: string;
  model: string;
  apiKey: string;
}

export type SelectionTarget =
  | { type: 'page' }
  | { type: 'section'; sectionId: string }
  | { type: 'element'; sectionId: string; elementId: string };
