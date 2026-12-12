import type {
  CanvasElement,
  ColorPalette,
  ElementKind,
  SectionBlock,
  SectionLayout,
} from '../types/studio';
import { BUILTIN_ART_PRESETS } from './patterns';
import { createTransparentBackground } from './themes';

export interface ElementCatalogItem {
  kind: ElementKind;
  name: string;
  category: 'm3-action' | 'm3-nav' | 'm3-input' | 'web-content';
  icon: string;
  description: string;
}

export const ELEMENT_CATEGORY_LABELS: Record<ElementCatalogItem['category'], string> = {
  'web-content': '文章・ビジュアル',
  'm3-action': 'ボタン・タグ',
  'm3-nav': 'ナビ・カード',
  'm3-input': '入力・設定',
};

export const ELEMENT_CATALOG: ElementCatalogItem[] = [
  // 文章・ビジュアル
  { kind: 'web-eyebrow-heading', name: '見出し', category: 'web-content', icon: 'title', description: '小見出し・大きな見出し・説明文のセット' },
  { kind: 'web-paragraph', name: '本文', category: 'web-content', icon: 'notes', description: '自由に追加できる段落テキスト' },
  { kind: 'web-image', name: '写真・画像', category: 'web-content', icon: 'image', description: '画像アップロード・URL・アートビジュアル枠' },
  { kind: 'web-bento-card', name: '特徴カード', category: 'web-content', icon: 'dashboard', description: 'アイコン・タイトル・説明の特徴カード' },
  { kind: 'web-stat-row', name: '数字・実績', category: 'web-content', icon: 'monitoring', description: '数字と単位を並べて見せる実績ブロック' },
  { kind: 'web-pricing-card', name: '料金プラン', category: 'web-content', icon: 'payments', description: 'プラン名・料金・機能一覧・ボタン' },
  { kind: 'web-quote', name: '利用者の声', category: 'web-content', icon: 'format_quote', description: '導入企業の声やおすすめコメント' },
  { kind: 'web-faq', name: 'よくある質問', category: 'web-content', icon: 'help_outline', description: '質問と回答のアコーディオン項目' },
  { kind: 'web-footer', name: 'フッター', category: 'web-content', icon: 'dock_to_bottom', description: 'ページ最下部のロゴとリンク集' },
  { kind: 'web-spacer', name: '区切り線', category: 'web-content', icon: 'horizontal_rule', description: 'セクション内の余白や区切り線' },

  // ボタン・タグ
  { kind: 'm3-button', name: 'ボタン', category: 'm3-action', icon: 'smart_button', description: '塗りつぶし・やわらか塗り・枠線・文字のみ' },
  { kind: 'm3-button-group', name: '2連ボタン', category: 'm3-action', icon: 'view_week', description: '主ボタンと副ボタンを横並びで配置' },
  { kind: 'm3-fab', name: '丸ボタン', category: 'm3-action', icon: 'add_circle', description: '角丸のアクションボタン' },
  { kind: 'm3-chip-group', name: 'タグ・チップ', category: 'm3-action', icon: 'label', description: 'カテゴリ選択や特徴タグの並び' },

  // ナビ・カード
  { kind: 'm3-top-app-bar', name: 'ヘッダー', category: 'm3-nav', icon: 'toolbar', description: 'ロゴ・リンク・右ボタンのある上部バー' },
  { kind: 'm3-nav-bar', name: '下部メニュー', category: 'm3-nav', icon: 'bottom_navigation', description: 'アイコン付きのスマホ下部メニュー' },
  { kind: 'm3-search-bar', name: '検索窓', category: 'm3-nav', icon: 'search', description: '丸みのある検索バー' },
  { kind: 'm3-tabs', name: 'タブ', category: 'm3-nav', icon: 'tab', description: '表示を切り替えるタブバー' },
  { kind: 'm3-card', name: 'カード', category: 'm3-nav', icon: 'web_asset', description: 'シンプルな情報カード' },
  { kind: 'm3-list', name: 'リスト', category: 'm3-nav', icon: 'list', description: 'アイコン・見出し・説明が並ぶリスト行' },
  { kind: 'm3-snackbar', name: 'お知らせバー', category: 'm3-nav', icon: 'call_to_action', description: '一時通知や案内のメッセージバー' },

  // 入力・設定
  { kind: 'm3-input', name: '入力欄', category: 'm3-input', icon: 'text_fields', description: 'ラベル付きのテキスト入力フォーム' },
  { kind: 'm3-switch', name: 'スイッチ', category: 'm3-input', icon: 'toggle_on', description: 'ON / OFF 切り替え付きの設定行' },
  { kind: 'm3-slider', name: 'スライダー', category: 'm3-input', icon: 'tune', description: '数値を調整するスライダー' },
  { kind: 'm3-progress', name: '進捗バー', category: 'm3-input', icon: 'linear_scale', description: '達成率や進み具合を表すバー' },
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
        label: '見出し',
        props: {
          eyebrow: 'NEW RELEASE',
          heading: '毎日の仕事を、もっと心地よく整える。',
          subheading: '必要な情報だけが自然と目に入る、軽やかなワークスペースを体験できます。',
          level: 'h1',
        },
      };
    case 'web-paragraph':
      return {
        label: '本文',
        props: {
          text: 'プロジェクトの目的や進捗、共有メモをひとつの画面に整理し、チーム全員が同じ景色を見ながら動けるようにします。',
        },
      };
    case 'web-image':
      return {
        label: '写真・画像',
        props: {
          src: BUILTIN_ART_PRESETS[0].dataUrl,
          sourceName: BUILTIN_ART_PRESETS[0].name,
          roleDescription: BUILTIN_ART_PRESETS[0].roleDescription,
          caption: 'サービスの空気感を伝えるメインビジュアル',
          aspect: '16/10',
          fit: 'cover',
        },
      };
    case 'web-bento-card':
      return {
        label: '特徴カード',
        props: {
          icon: 'layers',
          badge: '01',
          title: '情報をすっきり整理する',
          body: '関連するメモやタスクをひとつのカードにまとめ、状況の変化をひと目で把握できます。',
          ctaText: '詳しく見る',
        },
      };
    case 'web-stat-row':
      return {
        label: '数字・実績',
        props: {
          items: [
            { value: '12,000+', label: '導入チーム数' },
            { value: '99.9%', label: '稼働実績' },
            { value: '38%', label: '会議時間の削減' },
          ],
        },
      };
    case 'web-pricing-card':
      return {
        label: '料金プラン',
        props: {
          plan: 'スタンダード',
          price: '¥2,400',
          unit: '/ 月',
          featured: true,
          description: '個人制作から小規模チームの日常運用に最適',
          features: ['無制限のプロジェクト作成', 'メンバー招待と権限管理', '履歴バックアップと書き出し'],
          ctaLabel: 'このプランで始める',
        },
      };
    case 'web-quote':
      return {
        label: '利用者の声',
        props: {
          quote: '毎朝の朝会前にここを見るだけで、誰が何を進めているか自然に共有できるようになりました。',
          author: '高橋 栞',
          role: 'プロダクトマネージャー',
        },
      };
    case 'web-faq':
      return {
        label: 'よくある質問',
        props: {
          question: '無料プランから途中でアップグレードできますか？',
          answer: 'はい。作成済みのデータやメンバー設定をそのまま引き継いで、いつでもプランを切り替えられます。',
          open: true,
        },
      };
    case 'web-footer':
      return {
        label: 'フッター',
        props: {
          brand: 'Nagi Works',
          tagline: '日々の仕事に、心地よい余白を。',
          links: ['プロダクト', '事例紹介', '料金', 'サポート', 'お問い合わせ'],
          copyright: '© 2026 Nagi Works',
        },
      };
    case 'web-spacer':
      return {
        label: '区切り線',
        props: {
          height: 28,
          showLine: true,
        },
      };
    case 'm3-top-app-bar':
      return {
        label: 'ヘッダー',
        props: {
          title: 'Nagi Works',
          links: ['特徴', '事例', '料金', 'FAQ'],
          actionLabel: '無料で試す',
          showMenuIcon: true,
        },
      };
    case 'm3-nav-bar':
      return {
        label: '下部メニュー',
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
        label: 'ボタン',
        props: {
          text: '今すぐ始める',
          variant: 'filled',
          icon: 'arrow_forward',
        },
      };
    case 'm3-button-group':
      return {
        label: '2連ボタン',
        props: {
          primaryText: 'アカウント作成',
          primaryIcon: 'arrow_forward',
          secondaryText: '資料を見る',
          secondaryIcon: 'menu_book',
        },
      };
    case 'm3-fab':
      return {
        label: '丸ボタン',
        props: {
          icon: 'edit',
          label: '新規作成',
          extended: true,
        },
      };
    case 'm3-chip-group':
      return {
        label: 'タグ・チップ',
        props: {
          chips: ['すべて', '進行中', '確認待ち', '完了'],
          selectedIndex: 0,
        },
      };
    case 'm3-search-bar':
      return {
        label: '検索窓',
        props: {
          placeholder: 'キーワードで検索...',
        },
      };
    case 'm3-tabs':
      return {
        label: 'タブ',
        props: {
          tabs: ['概要', '詳細', 'レビュー'],
          activeIndex: 0,
        },
      };
    case 'm3-card':
      return {
        label: 'カード',
        props: {
          variant: 'tonal',
          eyebrow: 'HIGHLIGHT',
          title: '今週のピックアップ',
          body: '更新されたドキュメントや最近のチェック項目をわかりやすくまとめて表示します。',
          actionText: '詳細を見る',
        },
      };
    case 'm3-list':
      return {
        label: 'リスト',
        props: {
          items: [
            { icon: 'inbox', title: '受信トレイ', subtitle: '未確認のメッセージ 3 件' },
            { icon: 'star', title: 'お気に入り', subtitle: 'よく参照するプロジェクト' },
            { icon: 'archive', title: 'アーカイブ', subtitle: '完了済みの記録一覧' },
          ],
        },
      };
    case 'm3-snackbar':
      return {
        label: 'お知らせバー',
        props: {
          message: '変更内容を保存しました',
          actionLabel: '元に戻す',
        },
      };
    case 'm3-input':
      return {
        label: '入力欄',
        props: {
          label: 'メールアドレス',
          placeholder: 'name@example.com',
          helper: '最新のアップデート情報をお届けします',
        },
      };
    case 'm3-switch':
      return {
        label: 'スイッチ',
        props: {
          title: 'ダイジェスト通知を受け取る',
          subtitle: '毎朝9時にその日の予定をまとめて通知します',
          checked: true,
        },
      };
    case 'm3-slider':
      return {
        label: 'スライダー',
        props: {
          label: '音量レベル',
          value: 68,
        },
      };
    case 'm3-progress':
      return {
        label: '進捗バー',
        props: {
          label: 'プロジェクト進捗',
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
    name: 'ヘッダー',
    description: 'ページ上部のナビゲーションバー',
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
    name: 'トップ画面',
    description: 'キャッチコピー＋ボタン＋右側ビジュアル',
    icon: 'featured_video',
    build: (palette) => ({
      id: nextId('sec'),
      name: 'トップ画面',
      roleNote: 'サービスの価値と雰囲気を伝えるファーストビュー',
      layout: 'split-left',
      contentWidth: 'wide',
      paddingY: 56,
      paddingX: 32,
      gap: 28,
      surfaceStyle: 'transparent',
      cardRadius: 20,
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
    name: '特徴紹介',
    description: '見出し＋特徴カード＋数字実績の並び',
    icon: 'grid_view',
    build: (palette) => ({
      id: nextId('sec'),
      name: '特徴紹介',
      roleNote: '強みや機能をわかりやすく整理するブロック',
      layout: 'bento',
      contentWidth: 'wide',
      paddingY: 48,
      paddingX: 32,
      gap: 18,
      surfaceStyle: 'card',
      cardRadius: 20,
      background: createTransparentBackground(palette),
      dividerTop: 'none',
      dividerBottom: 'none',
      elements: [
        createElement('web-eyebrow-heading', {
          props: {
            eyebrow: 'CAPABILITIES',
            heading: 'チームの流れを、ひとつの画面に。',
            subheading: '話し合い・進捗・資料をすっきりとまとめ、誰でもすぐ状況をつかめます。',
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
    name: '料金プラン',
    description: 'プランごとの比較カード',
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
      cardRadius: 20,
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
            description: '個人利用や小規模なお試し導入にぴったりの無料枠',
            features: ['基本ワークスペース 3件まで', 'メンバー 2名まで共有可能', '30日間の履歴保持'],
            ctaLabel: '無料で始める',
          },
        }),
        createElement('web-pricing-card'),
      ],
    }),
  },
  {
    id: 'sec-faq',
    name: 'FAQ・声',
    description: '利用者の声とよくある質問',
    icon: 'quiz',
    build: (palette) => ({
      id: nextId('sec'),
      name: 'よくある質問',
      roleNote: '導入前の疑問解消と安心感の醸成',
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
            question: 'チームメンバーの人数制限や途中変更はありますか？',
            answer: '後から1名単位で増減でき、日割り計算で自動調整されます。',
            open: false,
          },
        }),
      ],
    }),
  },
  {
    id: 'sec-cta',
    name: 'お知らせバナー',
    description: '背景画像＋登録ボタンの訴求枠',
    icon: 'campaign',
    build: (palette) => ({
      id: nextId('sec'),
      name: 'アクション導線',
      roleNote: 'ページ終盤の登録・問い合わせ案内',
      layout: 'stack',
      contentWidth: 'medium',
      paddingY: 52,
      paddingX: 36,
      gap: 20,
      surfaceStyle: 'glass',
      cardRadius: 24,
      background: {
        ...createTransparentBackground(palette),
        baseType: 'solid',
        solidColor: palette.primaryContainer,
        pattern: 'topography',
        patternOpacity: 0.12,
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
            heading: 'チームの毎日の流れを、もっと軽やかに。',
            subheading: 'アカウント登録後、すぐに最初のプロジェクトを作成してメンバーを招待できます。',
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
    name: 'スマホ画面枠',
    description: 'スマホ枠の中にアプリ部品を並べる',
    icon: 'smartphone',
    build: (palette) => ({
      id: nextId('sec'),
      name: 'スマホ画面イメージ',
      roleNote: 'モバイルアプリ画面の操作イメージ',
      layout: 'mobile-frame' as SectionLayout,
      contentWidth: 'narrow',
      paddingY: 40,
      paddingX: 24,
      gap: 14,
      surfaceStyle: 'card',
      cardRadius: 28,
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
    description: 'ページ下部の案内リンクと著作権表記',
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
      cardRadius: 16,
      background: createTransparentBackground(palette),
      dividerTop: 'none',
      dividerBottom: 'none',
      elements: [createElement('web-footer')],
    }),
  },
];
