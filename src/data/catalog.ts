import type {
  CanvasElement,
  ColorPalette,
  ElementKind,
  SectionBlock,
  SectionLayout,
} from '../types/studio';
import { createTransparentBackground } from './themes';
import { BUILTIN_ART_PRESETS } from './patterns';

export interface ElementCatalogItem {
  kind: ElementKind;
  name: string;
  category: 'm3-action' | 'm3-nav' | 'm3-input' | 'web-content';
  icon: string;
  description: string;
}

export const ELEMENT_CATEGORY_LABELS: Record<ElementCatalogItem['category'], string> = {
  'web-content': 'Web セクション要素',
  'm3-action': 'M3E 操作・ボタン',
  'm3-nav': 'M3E ナビ・コンテナ',
  'm3-input': 'M3E 入力・進捗',
};

export const ELEMENT_CATALOG: ElementCatalogItem[] = [
  // Web 汎用要素
  { kind: 'web-eyebrow-heading', name: '見出しブロック', category: 'web-content', icon: 'title', description: '小見出し・主見出し・リード文のセット' },
  { kind: 'web-paragraph', name: '本文テキスト', category: 'web-content', icon: 'notes', description: '自由配置できる段落テキスト' },
  { kind: 'web-image', name: '画像 / アート枠', category: 'web-content', icon: 'image', description: '写真アップロード・URL・抽象アート枠' },
  { kind: 'web-bento-card', name: 'Bento カード', category: 'web-content', icon: 'dashboard', description: 'アイコン・見出し・説明の特徴カード' },
  { kind: 'web-stat-row', name: '数値・KPI', category: 'web-content', icon: 'monitoring', description: '数字と単位を強調する実績グループ' },
  { kind: 'web-pricing-card', name: '料金プラン', category: 'web-content', icon: 'payments', description: 'プラン名・価格・箇条書き・ボタン' },
  { kind: 'web-quote', name: '引用・レビュー', category: 'web-content', icon: 'format_quote', description: '利用者の声や編集メッセージ' },
  { kind: 'web-faq', name: 'FAQ / 折り畳み', category: 'web-content', icon: 'help_outline', description: '質問と回答のアコーディオン項目' },
  { kind: 'web-footer', name: 'フッター', category: 'web-content', icon: 'dock_to_bottom', description: 'ブランド表記と複数リンク列' },
  { kind: 'web-spacer', name: '区切り / 余白', category: 'web-content', icon: 'horizontal_rule', description: 'セクション内の余白や区切り線' },

  // M3E 操作
  { kind: 'm3-button', name: 'M3 ボタン', category: 'm3-action', icon: 'smart_button', description: 'Filled / Tonal / Outlined / Text' },
  { kind: 'm3-button-group', name: '連結ボタングループ', category: 'm3-action', icon: 'view_week', description: 'M3E 特有の連動ボタングループ' },
  { kind: 'm3-fab', name: 'FAB', category: 'm3-action', icon: 'add_circle', description: '丸みあるフローティングアクション' },
  { kind: 'm3-chip-group', name: 'チップ群', category: 'm3-action', icon: 'label', description: 'タグ・フィルター・選択チップ' },

  // M3E ナビ・コンテナ
  { kind: 'm3-top-app-bar', name: 'トップアプリバー', category: 'm3-nav', icon: 'toolbar', description: 'ロゴ・メニュー・CTA を備えた上部バー' },
  { kind: 'm3-nav-bar', name: 'ボトムナビ', category: 'm3-nav', icon: 'bottom_navigation', description: 'ピル型アクティブ表示のナビバー' },
  { kind: 'm3-search-bar', name: '検索バー', category: 'm3-nav', icon: 'search', description: 'ピル型の M3 検索バー' },
  { kind: 'm3-tabs', name: 'タブ切り替え', category: 'm3-nav', icon: 'tab', description: 'アンダーライン／ピルタブ' },
  { kind: 'm3-card', name: 'M3 カード', category: 'm3-nav', icon: 'web_asset', description: 'Elevated / Filled / Outlined カード' },
  { kind: 'm3-list', name: 'M3 リスト', category: 'm3-nav', icon: 'list', description: '先頭アイコン＋2行テキスト＋末尾矢印' },
  { kind: 'm3-snackbar', name: 'スナックバー', category: 'm3-nav', icon: 'call_to_action', description: '通知バナー／トースト表現' },

  // M3E 入力・進捗
  { kind: 'm3-input', name: 'テキスト入力', category: 'm3-input', icon: 'text_fields', description: 'フローティングラベル付き入力欄' },
  { kind: 'm3-switch', name: 'スイッチ / チェック', category: 'm3-input', icon: 'toggle_on', description: 'M3 スイッチ付きの項目行' },
  { kind: 'm3-slider', name: 'スライダー', category: 'm3-input', icon: 'tune', description: 'トラック＋つまみ付きスライダー' },
  { kind: 'm3-progress', name: 'プログレスバー', category: 'm3-input', icon: 'linear_scale', description: '線形／インジケーターバー' },
];

let uidCounter = 1;
export function nextId(prefix: string): string {
  uidCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${uidCounter}`;
}

export function createElement(kind: ElementKind, overrides?: Partial<CanvasElement>): CanvasElement {
  const base = getDefaultElementProps(kind);
  return {
    id: nextId('el'),
    kind,
    label: base.label,
    props: { ...base.props, ...(overrides?.props ?? {}) },
    style: { ...(overrides?.style ?? {}) },
  };
}

function getDefaultElementProps(kind: ElementKind): { label: string; props: Record<string, any> } {
  switch (kind) {
    case 'web-eyebrow-heading':
      return {
        label: '見出しブロック',
        props: {
          eyebrow: 'NEW APPROACH',
          heading: '人肌のある設計を、1枚のキャンバスから。',
          subheading: '背景の質感や光の抜け感まで自分の手で整えて、AI にそのまま渡せる基準デザインを作ります。',
          level: 'h1',
        },
      };
    case 'web-paragraph':
      return {
        label: '本文テキスト',
        props: {
          text: 'テンプレート任せの画一的な見た目から抜け出すために、余白・背景模様・写真トーンのバランスをこの場で確認できます。',
        },
      };
    case 'web-image':
      return {
        label: '画像 / アート枠',
        props: {
          src: BUILTIN_ART_PRESETS[0].dataUrl,
          sourceName: BUILTIN_ART_PRESETS[0].name,
          roleDescription: BUILTIN_ART_PRESETS[0].roleDescription,
          caption: 'メインビジュアル（背景やカードに馴染む抽象グラフィック）',
          aspect: '16/10',
          fit: 'cover',
        },
      };
    case 'web-bento-card':
      return {
        label: 'Bento カード',
        props: {
          icon: 'layers',
          badge: '01',
          title: '背景レイヤーを自在に重ねる',
          body: '単色・メッシュグラデ・12種のSVG模様・写真＋ぼかしオーバーレイを組み合わせて、AIには作れない空気感を作れます。',
          ctaText: '詳しく見る',
        },
      };
    case 'web-stat-row':
      return {
        label: '数値・KPI',
        props: {
          items: [
            { value: '12+', label: '背景パターン' },
            { value: '100%', label: '静的ホスティング' },
            { value: '1枚', label: '基準ページで展開' },
          ],
        },
      };
    case 'web-pricing-card':
      return {
        label: '料金プラン',
        props: {
          plan: 'スタジオプラン',
          price: '¥2,400',
          unit: '/ 月',
          featured: true,
          description: '個人制作から小規模チームのデザイン基盤に最適',
          features: ['全テンプレート・背景模様利用可能', '複数デバイス同時プレビュー', 'AI プロンプト無制限出力'],
          ctaLabel: 'このプランで始める',
        },
      };
    case 'web-quote':
      return {
        label: '引用・レビュー',
        props: {
          quote: 'AIに丸投げすると毎回同じ見た目になっていましたが、最初の1ページをここで組むだけで全体の質が劇的に変わりました。',
          author: '高橋 栞',
          role: 'プロダクトデザイナー',
        },
      };
    case 'web-faq':
      return {
        label: 'FAQ 項目',
        props: {
          question: 'この1ページだけで複数ページのサイトが作れますか？',
          answer: 'はい。出力プロンプトに「この基準ページのカラー・背景・余白ルールを他ページにも継承する」指示が含まれるため、AIが一貫したデザインで展開できます。',
          open: true,
        },
      };
    case 'web-footer':
      return {
        label: 'フッター',
        props: {
          brand: 'Atelier Studio',
          tagline: 'クラフト感のある Web 体験を、すべてのページへ。',
          links: ['プロダクト', '事例紹介', '料金', 'ドキュメント', 'お問い合わせ'],
          copyright: '© 2026 Atelier Studio',
        },
      };
    case 'web-spacer':
      return {
        label: '区切り / 余白',
        props: {
          height: 28,
          showLine: true,
        },
      };
    case 'm3-top-app-bar':
      return {
        label: 'トップアプリバー',
        props: {
          title: 'Atelier',
          links: ['特徴', 'ギャラリー', '料金', 'FAQ'],
          actionLabel: '無料で試す',
          showMenuIcon: true,
        },
      };
    case 'm3-nav-bar':
      return {
        label: 'ボトムナビ',
        props: {
          items: [
            { icon: 'home', label: 'ホーム', active: true },
            { icon: 'explore', label: '発見', active: false },
            { icon: 'favorite', label: '保存', active: false },
            { icon: 'person', label: '設定', active: false },
          ],
        },
      };
    case 'm3-button':
      return {
        label: 'M3 ボタン',
        props: {
          text: '今すぐデザインを始める',
          variant: 'filled',
          icon: 'arrow_forward',
        },
      };
    case 'm3-button-group':
      return {
        label: '連結ボタングループ',
        props: {
          primaryText: '基準ページを出力',
          primaryIcon: 'auto_awesome',
          secondaryText: 'ギャラリーを見る',
          secondaryIcon: 'grid_view',
        },
      };
    case 'm3-fab':
      return {
        label: 'FAB',
        props: {
          icon: 'edit',
          label: '新規作成',
          extended: true,
        },
      };
    case 'm3-chip-group':
      return {
        label: 'チップ群',
        props: {
          chips: ['背景模様対応', '画像オーバーレイ', 'M3 Expressive', 'レスポンシブ'],
          selectedIndex: 0,
        },
      };
    case 'm3-search-bar':
      return {
        label: '検索バー',
        props: {
          placeholder: 'テンプレートやパターンを検索...',
        },
      };
    case 'm3-tabs':
      return {
        label: 'タブ切り替え',
        props: {
          tabs: ['概要', '仕様', 'レビュー'],
          activeIndex: 0,
        },
      };
    case 'm3-card':
      return {
        label: 'M3 カード',
        props: {
          variant: 'tonal',
          eyebrow: 'FEATURE',
          title: 'M3 Expressive カード',
          body: '角丸とトーナルカラーによる柔らかな階層表現。背景模様の上でも読みやすさを保ちます。',
          actionText: '詳細',
        },
      };
    case 'm3-list':
      return {
        label: 'M3 リスト',
        props: {
          items: [
            { icon: 'palette', title: 'カラーロールと背景の統合', subtitle: 'ページとセクションのレイヤー設計' },
            { icon: 'texture', title: 'SVG模様のリアルタイム調整', subtitle: '密度・不透明度・角度を直感変更' },
            { icon: 'photo_library', title: '写真とオーバーレイの馴染ませ', subtitle: 'ぼかしと明度で文字の視認性を確保' },
          ],
        },
      };
    case 'm3-snackbar':
      return {
        label: 'スナックバー',
        props: {
          message: 'デザインルールが保存されました',
          actionLabel: '元に戻す',
        },
      };
    case 'm3-input':
      return {
        label: 'テキスト入力',
        props: {
          label: 'メールアドレス',
          placeholder: 'name@example.com',
          helper: 'アップデート情報をお届けします',
        },
      };
    case 'm3-switch':
      return {
        label: 'スイッチ項目',
        props: {
          title: '他ページにも背景模様を継承する',
          subtitle: '生成するプロンプトにデザイン展開ルールを含めます',
          checked: true,
        },
      };
    case 'm3-slider':
      return {
        label: 'スライダー',
        props: {
          label: '背景パターンの不透明度',
          value: 68,
        },
      };
    case 'm3-progress':
      return {
        label: 'プログレスバー',
        props: {
          label: 'デザイン完成度',
          value: 74,
        },
      };
  }
}

export interface SectionTemplateMeta {
  id: string;
  name: string;
  description: string;
  icon: string;
  build: (palette: ColorPalette) => SectionBlock;
}

export const SECTION_TEMPLATES: SectionTemplateMeta[] = [
  {
    id: 'sec-header',
    name: 'ナビゲーションヘッダー',
    description: '上部のトップアプリバー',
    icon: 'web_asset',
    build: (palette) => ({
      id: nextId('sec'),
      name: 'ヘッダー',
      roleNote: 'ページ最上部の共通ナビゲーション',
      layout: 'stack',
      contentWidth: 'wide',
      paddingY: 16,
      paddingX: 24,
      gap: 12,
      surfaceStyle: 'transparent',
      cardRadius: 16,
      background: createTransparentBackground(palette),
      dividerTop: 'none',
      dividerBottom: 'none',
      elements: [createElement('m3-top-app-bar')],
    }),
  },
  {
    id: 'sec-hero',
    name: 'ヒーロー（2カラム）',
    description: 'キャッチコピー＋CTA＋右側ビジュアル',
    icon: 'featured_video',
    build: (palette) => ({
      id: nextId('sec'),
      name: 'ヒーローセクション',
      roleNote: '世界観と価値を一瞬で伝えるファーストビュー',
      layout: 'split-left',
      contentWidth: 'wide',
      paddingY: 56,
      paddingX: 32,
      gap: 28,
      surfaceStyle: 'transparent',
      cardRadius: 24,
      background: {
        ...createTransparentBackground(palette),
        baseType: 'gradient',
        gradientStart: palette.primaryContainer,
        gradientEnd: palette.surface,
        gradientAngle: 155,
        pattern: 'grid',
        patternOpacity: 0.08,
        patternScale: 28,
      },
      dividerTop: 'none',
      dividerBottom: 'curve',
      elements: [
        createElement('web-eyebrow-heading'),
        createElement('web-image'),
        createElement('m3-button-group'),
      ],
    }),
  },
  {
    id: 'sec-bento',
    name: 'Bento 特徴グリッド',
    description: '非対称・多カラムの機能カード群',
    icon: 'grid_view',
    build: (palette) => ({
      id: nextId('sec'),
      name: '特徴 Bento グリッド',
      roleNote: '強みや機能をリズム感よく見せる Bento 配置',
      layout: 'bento',
      contentWidth: 'wide',
      paddingY: 48,
      paddingX: 32,
      gap: 18,
      surfaceStyle: 'card',
      cardRadius: 24,
      background: createTransparentBackground(palette),
      dividerTop: 'none',
      dividerBottom: 'none',
      elements: [
        createElement('web-eyebrow-heading', {
          props: {
            eyebrow: 'CAPABILITIES',
            heading: 'デザインを自分の手に取り戻す',
            subheading: '余白・カード質感・模様の重なりを視覚的に確かめながら組み上げられます。',
            level: 'h2',
          },
          style: { colSpan: 3 },
        }),
        createElement('web-bento-card', { style: { colSpan: 2 } }),
        createElement('m3-card'),
        createElement('web-stat-row', { style: { colSpan: 3 } }),
      ],
    }),
  },
  {
    id: 'sec-pricing',
    name: '料金・比較セクション',
    description: '2〜3列のプランカード',
    icon: 'payments',
    build: (palette) => ({
      id: nextId('sec'),
      name: '料金プラン',
      roleNote: 'プラン比較と申込導線',
      layout: 'grid-2',
      contentWidth: 'medium',
      paddingY: 48,
      paddingX: 32,
      gap: 20,
      surfaceStyle: 'transparent',
      cardRadius: 24,
      background: createTransparentBackground(palette),
      dividerTop: 'none',
      dividerBottom: 'none',
      elements: [
        createElement('web-pricing-card', {
          props: {
            plan: 'フリープラン',
            price: '¥0',
            unit: '/ ずっと',
            featured: false,
            description: 'まずは1ページの世界観設計を試したい方に',
            features: ['基本背景模様＆カラーパレット', '1ページ編集＆プレビュー', 'AI プロンプト出力'],
            ctaLabel: '無料で始める',
          },
        }),
        createElement('web-pricing-card'),
      ],
    }),
  },
  {
    id: 'sec-faq',
    name: 'FAQ・レビュー',
    description: 'よくある質問と利用者の声',
    icon: 'quiz',
    build: (palette) => ({
      id: nextId('sec'),
      name: 'よくある質問',
      roleNote: '導入前の疑問解消と信頼感の醸成',
      layout: 'stack',
      contentWidth: 'medium',
      paddingY: 44,
      paddingX: 32,
      gap: 14,
      surfaceStyle: 'tonal',
      cardRadius: 20,
      background: createTransparentBackground(palette),
      dividerTop: 'none',
      dividerBottom: 'none',
      elements: [
        createElement('web-quote'),
        createElement('web-faq'),
        createElement('web-faq', {
          props: {
            question: '背景に入れた画像や模様はどうプロンプトに変換されますか？',
            answer: '模様の種類・色・サイズ・不透明度や、画像の構図・ぼかし・オーバーレイ色まで構造化テキストとして書き出されます。',
            open: false,
          },
        }),
      ],
    }),
  },
  {
    id: 'sec-cta',
    name: '背景画像付き CTA バナー',
    description: '画像背景＋オーバーレイ＋登録導線',
    icon: 'campaign',
    build: (palette) => ({
      id: nextId('sec'),
      name: 'CTA バナー',
      roleNote: 'ページ終盤のコンバージョン・アクション誘導',
      layout: 'stack',
      contentWidth: 'medium',
      paddingY: 52,
      paddingX: 36,
      gap: 20,
      surfaceStyle: 'glass',
      cardRadius: 28,
      background: {
        ...createTransparentBackground(palette),
        baseType: 'solid',
        solidColor: palette.primaryContainer,
        pattern: 'topography',
        patternOpacity: 0.14,
        patternScale: 36,
        image: {
          src: BUILTIN_ART_PRESETS[5].dataUrl,
          sourceName: BUILTIN_ART_PRESETS[5].name,
          roleDescription: BUILTIN_ART_PRESETS[5].roleDescription,
          fit: 'cover',
          position: 'center',
          opacity: 0.55,
          blur: 2,
          brightness: 1,
          overlayColor: palette.surface,
          overlayOpacity: 0.35,
          attachment: 'scroll',
        },
      },
      dividerTop: 'none',
      dividerBottom: 'none',
      elements: [
        createElement('web-eyebrow-heading', {
          props: {
            eyebrow: 'GET STARTED',
            heading: 'この世界観のまま、プロダクトを立ち上げよう。',
            subheading: '右側のプロンプトをコピーして AI コーディングツールに貼り付けるだけです。',
            level: 'h2',
          },
          style: { textAlign: 'center' },
        }),
        createElement('m3-button', {
          style: { textAlign: 'center' },
        }),
      ],
    }),
  },
  {
    id: 'sec-mobile-ui',
    name: 'M3E アプリ枠セクション',
    description: 'スマホ UI 風のコンテナの中に部品を配置',
    icon: 'smartphone',
    build: (palette) => ({
      id: nextId('sec'),
      name: 'M3E アプリUI ショーケース',
      roleNote: 'アプリ画面やモバイル体験の基準コンポーネント群',
      layout: 'mobile-frame' as SectionLayout,
      contentWidth: 'narrow',
      paddingY: 40,
      paddingX: 24,
      gap: 14,
      surfaceStyle: 'card',
      cardRadius: 32,
      background: createTransparentBackground(palette),
      dividerTop: 'none',
      dividerBottom: 'none',
      elements: [
        createElement('m3-search-bar'),
        createElement('m3-chip-group'),
        createElement('m3-list'),
        createElement('m3-nav-bar'),
      ],
    }),
  },
  {
    id: 'sec-footer',
    name: 'フッター',
    description: 'ページ下部のナビゲーションとコピーライト',
    icon: 'dock_to_bottom',
    build: (palette) => ({
      id: nextId('sec'),
      name: 'フッター',
      roleNote: 'ページ下部の案内リンク・著作権表記',
      layout: 'stack',
      contentWidth: 'wide',
      paddingY: 32,
      paddingX: 28,
      gap: 12,
      surfaceStyle: 'tonal',
      cardRadius: 20,
      background: createTransparentBackground(palette),
      dividerTop: 'none',
      dividerBottom: 'none',
      elements: [createElement('web-footer')],
    }),
  },
];
