import { ELEMENT_CATALOG } from '../data/catalog';
import { describeBackgroundForPrompt } from '../data/patterns';
import { FONT_PAIRS, STYLE_PRESETS, getRadiusPx } from '../data/themes';
import type { CanvasElement, ProjectDocument, SectionBlock } from '../types/studio';

function describeLayout(layout: SectionBlock['layout']): string {
  switch (layout) {
    case 'stack':
      return '縦積み1カラム';
    case 'grid-2':
      return '2カラム均等グリッド（モバイル時は1カラム）';
    case 'grid-3':
      return '3カラム均等グリッド（モバイル時は1カラム）';
    case 'grid-4':
      return '4カラム均等グリッド（タブレット2列／モバイル1列）';
    case 'split-left':
      return '左右非対称スプリット（左テキスト・右ビジュアル）';
    case 'split-right':
      return '左右非対称スプリット（左ビジュアル・右テキスト）';
    case 'bento':
      return 'Bento 非対称グリッド（3列ベース＋colSpan指定で強弱）';
    case 'mobile-frame':
      return 'スマホアプリ実機フレーム風コンテナ（幅約390px・中央配置）';
  }
}

function describeSurface(style: SectionBlock['surfaceStyle'], radius: number): string {
  switch (style) {
    case 'transparent':
      return '背景透過（セクション単体枠なし）';
    case 'card':
      return `サーフェスカード（角丸 ${radius}px、柔らかな立体感）`;
    case 'glass':
      return `グラスモーフィズム（半透明サーフェス＋backdrop-filter: blur(16px)、角丸 ${radius}px）`;
    case 'tonal':
      return `M3 トーナルコンテナ（surfaceContainer 背景、角丸 ${radius}px）`;
    case 'bordered':
      return `罫線囲みコンテナ（1px以上の明確な枠線、角丸 ${radius}px）`;
  }
}

function describeElement(el: CanvasElement, idx: number): string {
  const meta = ELEMENT_CATALOG.find((c) => c.kind === el.kind);
  const name = meta?.name ?? el.label ?? el.kind;
  const p = el.props;
  const parts: string[] = [];

  switch (el.kind) {
    case 'web-eyebrow-heading':
      parts.push(`見出しレベル ${p.level || 'h2'} / 小見出し「${p.eyebrow || ''}」 / 主見出し「${p.heading || ''}」`);
      if (p.subheading) parts.push(`リード文「${p.subheading}」`);
      break;
    case 'web-paragraph':
      parts.push(`本文「${p.text || ''}」`);
      break;
    case 'web-image':
      parts.push(`画像（ソース: ${p.sourceName || '指定画像'} / 構図・役割: ${p.roleDescription || p.caption || 'ビジュアル'} / 比率 ${p.aspect || '16/10'} / fit: ${p.fit || 'cover'}）`);
      break;
    case 'web-bento-card':
      parts.push(`アイコン ${p.icon} / バッジ「${p.badge}」 / タイトル「${p.title}」 / 本文「${p.body}」 / リンク「${p.ctaText}」`);
      break;
    case 'web-stat-row': {
      const items = (p.items || []) as { value: string; label: string }[];
      parts.push(`KPI群: ${items.map((it) => `${it.value}(${it.label})`).join(' / ')}`);
      break;
    }
    case 'web-pricing-card':
      parts.push(`プラン「${p.plan}」 ${p.price}${p.unit}${p.featured ? ' [強調プラン]' : ''} / 説明「${p.description}」 / 項目: ${(p.features || []).join('、')} / CTA「${p.ctaLabel}」`);
      break;
    case 'web-quote':
      parts.push(`引用「${p.quote}」 — ${p.author}（${p.role}）`);
      break;
    case 'web-faq':
      parts.push(`Q「${p.question}」 / A「${p.answer}」（初期状態: ${p.open ? '展開' : '折り畳み'}）`);
      break;
    case 'web-footer':
      parts.push(`ブランド「${p.brand}」 / タグライン「${p.tagline}」 / リンク: ${(p.links || []).join('、')} / ${p.copyright}`);
      break;
    case 'web-spacer':
      parts.push(`余白高さ ${p.height}px${p.showLine ? '（水平区切り線あり）' : ''}`);
      break;
    case 'm3-top-app-bar':
      parts.push(`ロゴ「${p.title}」 / ナビリンク: ${(p.links || []).join('、')} / 右アクションボタン「${p.actionLabel}」`);
      break;
    case 'm3-nav-bar': {
      const items = (p.items || []) as { label: string; active: boolean }[];
      parts.push(`ボトムナビ項目: ${items.map((it) => `${it.label}${it.active ? '(選択中)' : ''}`).join(' / ')}`);
      break;
    }
    case 'm3-button':
      parts.push(`ボタン「${p.text}」（スタイル: ${p.variant} / アイコン: ${p.icon || 'なし'}）`);
      break;
    case 'm3-button-group':
      parts.push(`連結ボタングループ: 主ボタン「${p.primaryText}」＋ 副ボタン「${p.secondaryText}」`);
      break;
    case 'm3-fab':
      parts.push(`FAB「${p.label}」（アイコン: ${p.icon} / ${p.extended ? '拡張ピル型' : '円形'}）`);
      break;
    case 'm3-chip-group':
      parts.push(`チップ群: ${(p.chips || []).join('、')}（選択中インデックス: ${p.selectedIndex}）`);
      break;
    case 'm3-search-bar':
      parts.push(`検索バー（プレースホルダー「${p.placeholder}」）`);
      break;
    case 'm3-tabs':
      parts.push(`タブ: ${(p.tabs || []).join(' / ')}（アクティブ: ${(p.tabs || [])[p.activeIndex] ?? ''}）`);
      break;
    case 'm3-card':
      parts.push(`M3カード（${p.variant}） / 小見出し「${p.eyebrow}」 / タイトル「${p.title}」 / 本文「${p.body}」 / 操作「${p.actionText}」`);
      break;
    case 'm3-list': {
      const items = (p.items || []) as { title: string; subtitle: string }[];
      parts.push(`M3リスト(${items.length}件): ${items.map((it) => `${it.title}(${it.subtitle})`).join(' / ')}`);
      break;
    }
    case 'm3-snackbar':
      parts.push(`スナックバー「${p.message}」 / 操作「${p.actionLabel}」`);
      break;
    case 'm3-input':
      parts.push(`入力欄「${p.label}」（例: ${p.placeholder} / 補足: ${p.helper}）`);
      break;
    case 'm3-switch':
      parts.push(`スイッチ行「${p.title}」（${p.checked ? 'ON' : 'OFF'} / 補足: ${p.subtitle}）`);
      break;
    case 'm3-slider':
      parts.push(`スライダー「${p.label}」（値: ${p.value}%）`);
      break;
    case 'm3-progress':
      parts.push(`プログレスバー「${p.label}」（進捗: ${p.value}%）`);
      break;
  }

  // 個別スタイル上書き
  const styleNotes: string[] = [];
  const s = el.style;
  if (s.colSpan && s.colSpan > 1) styleNotes.push(`幅 ${s.colSpan}カラム占有`);
  if (s.textAlign) styleNotes.push(`揃え ${s.textAlign}`);
  if (s.bgColor) styleNotes.push(`背景色 ${s.bgColor}`);
  if (s.bgGradient) styleNotes.push(`グラデ ${s.bgGradient}`);
  if (s.textColor) styleNotes.push(`文字色 ${s.textColor}`);
  if (typeof s.radius === 'number') styleNotes.push(`角丸 ${s.radius}px`);
  if (typeof s.padding === 'number') styleNotes.push(`内側余白 ${s.padding}px`);
  if (typeof s.backdropBlur === 'number' && s.backdropBlur > 0) styleNotes.push(`すりガラス blur(${s.backdropBlur}px)`);
  if (s.shadow && s.shadow !== 'inherit') styleNotes.push(`影 ${s.shadow}`);
  if ((s.offsetX && s.offsetX !== 0) || (s.offsetY && s.offsetY !== 0)) {
    styleNotes.push(`位置オフセット (${s.offsetX ?? 0}px, ${s.offsetY ?? 0}px)`);
  }
  if (s.rotation && s.rotation !== 0) styleNotes.push(`傾き ${s.rotation}deg`);
  if (s.fontScale && s.fontScale !== 1) styleNotes.push(`文字倍率 ${s.fontScale}x`);

  const overrideSuffix = styleNotes.length > 0 ? ` [個別調整: ${styleNotes.join(' / ')}]` : '';
  return `  ${idx + 1}. 【${name}】${parts.join(' ')}${overrideSuffix}`;
}

export function generateDesignPrompt(doc: ProjectDocument): string {
  const { theme, pageBackground, sections } = doc;
  const c = theme.colors;
  const preset = STYLE_PRESETS.find((s) => s.id === theme.stylePreset);
  const font = FONT_PAIRS.find((f) => f.id === theme.fontPair);
  const radii = getRadiusPx(theme.radiusScale);

  const lines: string[] = [];

  lines.push(`# ビジュアルデザイン実装指示書（基準ページ: ${doc.title}）`);
  lines.push('');
  lines.push('以下のデザイン仕様は、人間が意図を持って設計した「基準となる1ページ」のビジュアル設計書です。');
  lines.push('AI にありがちな画一的・無個性なテンプレートデザインに勝手に置き換えず、配色・背景の模様や画像レイヤー・余白リズム・角丸・コンポーネント表現を忠実に実装してください。');
  lines.push('特定フレームワークへの依存は指定しないため、採用プロジェクトの技術スタックに合わせてそのまま再現してください。');
  lines.push('');

  if (doc.siteConcept.trim()) {
    lines.push('## 1. サイトの目的・世界観');
    lines.push(doc.siteConcept.trim());
    lines.push('');
  }

  if (doc.includeMultiPageRule) {
    lines.push('## 2. 他ページへの展開ルール（重要）');
    lines.push('- この1ページをサイト全体の「デザイン基準（Single Source of Truth）」として扱ってください。');
    lines.push('- 一覧ページ・詳細ページ・設定ページ・問い合わせページなど他のページを追加・生成する際も、ここで定義されたカラーロール、背景模様／質感、タイポグラフィ階層、角丸、サーフェススタイル（カード／ガラス／枠線）を必ず一貫して継承してください。');
    lines.push('- モバイル（約390px）〜タブレット（約768px）〜デスクトップ（1280px以上）のレスポンシブ対応を行い、横溢れや文字被りを起こさないでください。');
    lines.push('');
  }

  lines.push('## 3. デザインシステム＆カラートークン');
  lines.push(`- スタイル方向性: **${preset?.name ?? theme.stylePreset}**（${preset?.summary ?? ''}）`);
  lines.push(`- トーン: ${theme.darkSurface ? 'ダークサーフェス基調' : 'ライトサーフェス基調'}`);
  lines.push(`- カラーパレット「${c.name}」:`);
  lines.push(`  - primary: \`${c.primary}\` / onPrimary: \`${c.onPrimary}\``);
  lines.push(`  - primaryContainer: \`${c.primaryContainer}\` / onPrimaryContainer: \`${c.onPrimaryContainer}\``);
  lines.push(`  - secondary: \`${c.secondary}\` / secondaryContainer: \`${c.secondaryContainer}\` / tertiary: \`${c.tertiary}\``);
  lines.push(`  - surface: \`${c.surface}\` / surfaceContainer: \`${c.surfaceContainer}\` / surfaceContainerHigh: \`${c.surfaceContainerHigh}\``);
  lines.push(`  - text: \`${c.text}\` / textMuted: \`${c.textMuted}\` / border: \`${c.border}\``);
  lines.push(`- タイポグラフィ:`);
  lines.push(`  - 見出し書体: \`${font?.headingFamily}\``);
  lines.push(`  - 本文書体: \`${font?.bodyFamily}\``);
  lines.push(`- 形状・境界・質感:`);
  lines.push(`  - 角丸スケール（${theme.radiusScale}）: カード \`${radii.card}px\` / ボタン \`${radii.button === 999 ? '完全ピル型(9999px)' : `${radii.button}px`}\` / チップ \`${radii.chip === 999 ? 'ピル型' : `${radii.chip}px`}\``);
  lines.push(`  - 境界線: ${theme.borderStrength} / 立体感(影): ${theme.elevationStyle}`);
  lines.push(`  - モーション方針: ${theme.motionFeel}`);
  lines.push('');

  lines.push('## 4. ページ全体背景レイヤー');
  lines.push(...describeBackgroundForPrompt(pageBackground, 'ページ'));
  lines.push('');

  lines.push(`## 5. セクション構成（上から順に全 ${sections.length} セクション）`);
  sections.forEach((sec, sIdx) => {
    lines.push('');
    lines.push(`### セクション ${sIdx + 1}: ${sec.name}`);
    if (sec.roleNote) {
      lines.push(`- 役割: ${sec.roleNote}`);
    }
    lines.push(`- レイアウト: ${describeLayout(sec.layout)} / コンテンツ幅: ${sec.contentWidth} / 余白: 上下 ${sec.paddingY}px・左右 ${sec.paddingX}px / 要素間隔: ${sec.gap}px`);
    lines.push(`- コンテナ質感: ${describeSurface(sec.surfaceStyle, sec.cardRadius)}`);
    if (sec.dividerTop !== 'none' || sec.dividerBottom !== 'none') {
      lines.push(`- セクション境界ディバイダー: 上端 \`${sec.dividerTop}\` / 下端 \`${sec.dividerBottom}\``);
    }
    const bgLines = describeBackgroundForPrompt(sec.background, 'セクション');
    if (sec.background.baseType !== 'transparent' || sec.background.pattern !== 'none' || sec.background.image) {
      lines.push(...bgLines);
    }
    lines.push('- 配置要素:');
    if (sec.elements.length === 0) {
      lines.push('  （要素なし）');
    } else {
      sec.elements.forEach((el, eIdx) => {
        lines.push(describeElement(el, eIdx));
      });
    }
  });

  if (doc.customNotes.trim()) {
    lines.push('');
    lines.push('## 6. デザイナーからの補足・禁止事項');
    lines.push(doc.customNotes.trim());
  }

  return lines.join('\n');
}
