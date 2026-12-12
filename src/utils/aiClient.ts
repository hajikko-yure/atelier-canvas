import { COLOR_PALETTES, STYLE_PRESETS } from '../data/themes';
import { createElement, nextId } from '../data/catalog';
import type { AiSettings, ElementKind, ProjectDocument, SectionLayout } from '../types/studio';

const AI_SETTINGS_KEY = 'atelier_canvas_ai_settings_v1';

export function loadAiSettings(): AiSettings {
  try {
    const raw = localStorage.getItem(AI_SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        provider: parsed.provider || 'openai-compatible',
        baseUrl: parsed.baseUrl || 'https://api.openai.com/v1',
        model: parsed.model || 'gpt-4o-mini',
        apiKey: parsed.apiKey || '',
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    provider: 'openai-compatible',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    apiKey: '',
  };
}

export function saveAiSettings(settings: AiSettings): void {
  try {
    localStorage.setItem(AI_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

interface AiGeneratedPlan {
  title?: string;
  siteConcept?: string;
  paletteId?: string;
  stylePreset?: string;
  pattern?: string;
  sections?: Array<{
    name: string;
    roleNote?: string;
    layout?: SectionLayout;
    surfaceStyle?: 'transparent' | 'card' | 'glass' | 'tonal' | 'bordered';
    elements?: Array<{
      kind: ElementKind;
      props?: Record<string, any>;
    }>;
  }>;
}

export async function generateDesignFromPrompt(
  instruction: string,
  settings: AiSettings,
  baseDoc: ProjectDocument
): Promise<ProjectDocument> {
  if (!settings.apiKey.trim()) {
    throw new Error('API キーが設定されていません。左パネルの「AI 設定」から入力してください。');
  }

  const systemPrompt = `あなたは優れた Web デザイナーです。ユーザーの要望に基づき、デザインキャンバス用のJSON構成案を返してください。
必ず純粋な JSON オブジェクトのみを返し、マークダウンコードブロック以外の文章を含めないでください。

利用可能な paletteId: ${COLOR_PALETTES.map((p) => p.id).join(', ')}
利用可能な stylePreset: ${STYLE_PRESETS.map((s) => s.id).join(', ')}
利用可能な pattern: none, dots, grid, diagonal, waves, topography, checker, cross, rings, diamonds, bricks, noise
利用可能な section.layout: stack, grid-2, grid-3, split-left, bento, mobile-frame
利用可能な element.kind: m3-top-app-bar, web-eyebrow-heading, web-paragraph, web-image, web-bento-card, web-stat-row, web-pricing-card, web-quote, web-faq, web-footer, m3-button, m3-button-group, m3-chip-group, m3-card, m3-list, m3-search-bar, m3-input, m3-switch

JSON スキーマ:
{
  "title": "ページタイトル",
  "siteConcept": "サイトの世界観と目的（日本語）",
  "paletteId": "paletteIdから1つ",
  "stylePreset": "stylePresetから1つ",
  "pattern": "patternから1つ",
  "sections": [
    {
      "name": "セクション名",
      "roleNote": "役割説明",
      "layout": "stack",
      "surfaceStyle": "transparent",
      "elements": [
        { "kind": "web-eyebrow-heading", "props": { "eyebrow": "...", "heading": "...", "subheading": "...", "level": "h1" } }
      ]
    }
  ]
}`;

  let contentText = '';

  if (settings.provider === 'gemini') {
    const endpoint = `${settings.baseUrl.replace(/\/$/, '')}/models/${encodeURIComponent(settings.model)}:generateContent?key=${encodeURIComponent(settings.apiKey)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\n\nユーザーの要望:\n${instruction}` }],
          },
        ],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    });
    if (!res.ok) {
      throw new Error(`Gemini API エラー (${res.status}): ${await res.text()}`);
    }
    const data = await res.json();
    contentText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  } else if (settings.provider === 'anthropic') {
    const endpoint = `${settings.baseUrl.replace(/\/$/, '')}/messages`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': settings.apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: settings.model,
        max_tokens: 2500,
        system: systemPrompt,
        messages: [{ role: 'user', content: instruction }],
      }),
    });
    if (!res.ok) {
      throw new Error(`Anthropic API エラー (${res.status}): ${await res.text()}`);
    }
    const data = await res.json();
    contentText = data?.content?.[0]?.text || '';
  } else {
    const endpoint = `${settings.baseUrl.replace(/\/$/, '')}/chat/completions`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.apiKey}`,
      },
      body: JSON.stringify({
        model: settings.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: instruction },
        ],
        temperature: 0.7,
      }),
    });
    if (!res.ok) {
      throw new Error(`API エラー (${res.status}): ${await res.text()}`);
    }
    const data = await res.json();
    contentText = data?.choices?.[0]?.message?.content || '';
  }

  const cleaned = contentText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  const plan = JSON.parse(cleaned) as AiGeneratedPlan;
  const palette = COLOR_PALETTES.find((p) => p.id === plan.paletteId) ?? baseDoc.theme.colors;
  const preset = STYLE_PRESETS.find((s) => s.id === plan.stylePreset);

  const validKinds = new Set<string>([
    'm3-top-app-bar', 'm3-nav-bar', 'm3-button', 'm3-button-group', 'm3-fab',
    'm3-chip-group', 'm3-search-bar', 'm3-tabs', 'm3-card', 'm3-list',
    'm3-input', 'm3-switch', 'm3-slider', 'm3-progress', 'm3-snackbar',
    'web-eyebrow-heading', 'web-paragraph', 'web-image', 'web-bento-card',
    'web-stat-row', 'web-pricing-card', 'web-quote', 'web-faq', 'web-footer', 'web-spacer',
  ]);

  const validLayouts = new Set<SectionLayout>([
    'stack', 'grid-2', 'grid-3', 'grid-4', 'split-left', 'split-right', 'bento', 'mobile-frame',
  ]);
  const validSurfaces = new Set(['transparent', 'card', 'glass', 'tonal', 'bordered'] as const);
  const validPatterns = new Set([
    'none', 'dots', 'grid', 'diagonal', 'waves', 'topography', 'checker', 'cross', 'rings', 'diamonds', 'bricks', 'noise',
  ]);

  const sections = (plan.sections || []).map((sec) => {
    const safeLayout: SectionLayout =
      sec.layout && validLayouts.has(sec.layout) ? sec.layout : 'stack';
    const safeSurface =
      sec.surfaceStyle && validSurfaces.has(sec.surfaceStyle as any)
        ? sec.surfaceStyle
        : 'transparent';
    return {
      id: nextId('sec'),
      name: sec.name || 'セクション',
      roleNote: sec.roleNote || '',
      layout: safeLayout,
      contentWidth: 'wide' as const,
      paddingY: 40,
      paddingX: 32,
      gap: 18,
      surfaceStyle: safeSurface as 'transparent' | 'card' | 'glass' | 'tonal' | 'bordered',
      cardRadius: 24,
      background: {
        baseType: 'transparent' as const,
        solidColor: palette.surfaceContainer,
        gradientStart: palette.primaryContainer,
        gradientEnd: palette.secondaryContainer,
        gradientAngle: 135,
        meshColors: [palette.primaryContainer, palette.secondaryContainer, palette.surfaceContainerHigh] as [string, string, string],
        pattern: 'none' as const,
        patternColor: palette.primary,
        patternOpacity: 0.1,
        patternScale: 24,
        patternRotation: 0,
        image: null,
      },
      dividerTop: 'none' as const,
      dividerBottom: 'none' as const,
      elements: (sec.elements || [])
        .filter((el) => el && validKinds.has(el.kind))
        .map((el) => createElement(el.kind, { props: el.props })),
    };
  });

  const safePattern =
    plan.pattern && validPatterns.has(plan.pattern)
      ? (plan.pattern as ProjectDocument['pageBackground']['pattern'])
      : baseDoc.pageBackground.pattern;

  return {
    ...baseDoc,
    id: nextId('proj'),
    title: plan.title || baseDoc.title,
    siteConcept: plan.siteConcept || instruction,
    theme: {
      ...baseDoc.theme,
      paletteId: palette.id,
      colors: { ...palette },
      stylePreset: preset?.id ?? baseDoc.theme.stylePreset,
      radiusScale: preset?.defaultRadius ?? baseDoc.theme.radiusScale,
      motionFeel: preset?.defaultMotion ?? baseDoc.theme.motionFeel,
      borderStrength: preset?.defaultBorder ?? baseDoc.theme.borderStrength,
      elevationStyle: preset?.defaultElevation ?? baseDoc.theme.elevationStyle,
      fontPair: preset?.defaultFontPair ?? baseDoc.theme.fontPair,
      darkSurface: palette.id === 'midnight-cyan',
    },
    pageBackground: {
      ...baseDoc.pageBackground,
      solidColor: palette.surface,
      patternColor: palette.primary,
      pattern: safePattern,
    },
    sections: sections.length > 0 ? sections : baseDoc.sections,
    updatedAt: new Date().toISOString(),
  };
}
