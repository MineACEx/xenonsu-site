import type { Dict } from './dict';

export const ja: Dict = {
  meta: {
    title: 'XenonSU',
    description:
      'XenonSU は上流 KernelSU の supercall ABI とモジュール互換を維持しつつ、オプションの Stealth v2 隠蔽エンジンと ColorOS 17 COUI による全面刷新を組み合わせています。',
  },

  nav: {
    product: 'プロダクト',
    docs: 'ドキュメント',
    download: 'ダウンロード',
    github: 'GitHub',
    language: '言語',
    theme: '外観',
    themeLight: 'ライト',
    themeDark: 'ダーク',
    themeAuto: 'システム',
    menu: 'メニュー',
    close: '閉じる',
  },

  hero: {
    eyebrow: 'KernelSU · ColorOS 17',
    title: 'root|を ColorOS の色で',
    lead:
      'ColorOS の端末に似合うマネージャー。カーネルインターフェースも、モジュール形式も、su も同じまま——変わったのは見える表面だけで、そこは ColorOS 自身が使っているコンポーネントライブラリで描かれています。',
    primary: 'XenonSU を入手',
    secondary: 'ドキュメントを読む',
    legacy: '旧サイト',
    legacyHref: 'https://mineacex.github.io/XenonSU/ja/',
    facts: [
      { k: '8', v: '内蔵カーネルモジュール' },
      { k: '5', v: '言語' },
      { k: 'GPL-3.0', v: '上流と同じ' },
    ],
    meta: 'GPL-3.0 · arm64-v8a · Android 13+',
  },

  stage: { scroll: 'スクロール' },

  features: {
    kicker: '設計と体験',
    title: '上流の契約はそのまま、隠蔽と表面を進化',
    lead:
      'KernelSU の権限モデルとモジュール互換を保ったまま、公開 ABI 上に Stealth v2 隠蔽エンジンを重ね、すべての画面を COUI で再構築しています。',
    items: [
      {
        title: 'カーネルレベルであって、外殻ではない',
        body:
          'root はカーネルモジュールが与えるもので、システムパーティションの書き換えではありません。ディスクに痕跡を残さず、/system は出荷時のままです。',
      },
      {
        title: 'Stealth v2・隠蔽エンジン',
        body:
          '選んだアプリの探索にはカーネル側が応答します。パスと root の痕跡は -ENOENT、プロパティ領域は洗浄済みの複製を返し、パーティションは純正の読み取り専用として報告し、@magisk / @ksu のソケットは接続を拒否します。対象は指定した UID だけで、init と許可済みアプリは経路ごと迂回します。',
      },
      {
        title: 'G2 を、あらゆる場所に',
        body:
          'カードは連続曲率の角丸です。超楕円は直線と角が接する点で曲率がゼロになるため、目に見える折れが生じません。ピル形状もサンプリングしたクリップパスで同じ処理をします。',
      },
      {
        title: 'カード工房',
        body:
          'ホームの Bento はドラッグで並べ替え、4 段階のサイズを入れ替えられます。さらに 4 つのカスタム枠があり、タイトル、4 種のスタイル、4 種のレイアウト、12 のアイコンを設定でき、タップで root シェルを実行して出力をその場に表示できます。',
      },
      {
        title: '凝光、平板ではなく',
        body:
          'バーは固定された半透明の板の上にあるのではなく、ハイライトがスクロールに追従します。表面は、下で光が動くガラスとして読めます。',
      },
      {
        title: 'ライト・ダーク・AMOLED・Monet',
        body:
          '4 つのスキームに、壁紙から色を取る Monet ダイナミックカラー、任意のキーカラー、ランチャーアイコンに追従するアクセント、そして自分の写真に差し替えられるヒーローカード。',
      },
      {
        title: 'Android 12〜17 を LKM で',
        body:
          '8 つの KMI 向けビルド済みモジュールがすべて APK に入っています（android12-5.10 から android17-6.18 まで）。1 つのパッケージで直接パッチでき、システムパーティションには触れません。',
      },
      {
        title: 'AI ラボ',
        body:
          '無料のモデル経路を内蔵しているので、キーなしで使えます。インストール済みモジュールを読み、同じプロパティを奪い合う 2 つを名指ししたり、スクリプトの動作を言葉で説明します。プロバイダーは差し替え可能で、ツール呼び出しは許可リストで読み取り専用です。',
      },
    ],
  },

  invariant: {
    kicker: '変わらないもの',
    title: 'KernelSU で動くモジュールは、ここでも動きます',
    lead: 'Stealth v2 は公開 ABI 上にオプションとして重ねられ、起動時は無効です。以下の上流契約はすべて一字も変えていません。',
    rows: [
      { k: 'カーネルインターフェース', v: '上流 KernelSU の supercall ABI（UAPI-1 準拠）' },
      { k: 'デーモン', v: 'ksud、同じ契約' },
      { k: 'モジュール', v: '/data/adb/modules、同じ形式' },
      { k: 'アプリプロファイル', v: '未変更' },
      { k: '許可リスト', v: '未変更（Stealth 対象と厳格に分離）' },
      { k: 'su 互換', v: '未変更' },
      { k: 'SELinux', v: '未変更' },
      { k: 'ライセンス', v: 'GPL-3.0、上流と同じ' },
    ],
  },

  install: {
    kicker: 'インストール',
    title: '4 ステップ、1 回のパッチ',
    lead:
      'マネージャーが純正の boot イメージをパッチし、その結果を書き戻します。先にバックアップを——そこだけが取り返しのつかない工程です。',
    steps: [
      { n: '01', t: 'バックアップ', d: '現在の boot と init_boot を吸い出し、端末の外に保管します。' },
      { n: '02', t: 'パッチ', d: 'アプリ → インストール → ファイルを選択してパッチ、で純正イメージを選びます。' },
      { n: '03', t: '書き込み', d: 'パッチ済みイメージを fastboot で書き戻し、再起動します。' },
      { n: '04', t: '確認', d: 'ホームのカードがインストール済みになり、ksud kernel supported-kmi が 8 つの KMI を返すはずです。' },
    ],
  },

  requirements: {
    kicker: '動作環境',
    title: '書き込む前に確認を',
    items: [
      { k: 'Android', v: 'マネージャーは 13+、カーネル側は 12+' },
      { k: 'アーキテクチャ', v: 'arm64-v8a' },
      { k: 'カーネル', v: 'GKI android12-5.10 → android17-6.18' },
      { k: 'Bootloader', v: 'アンロック必須' },
    ],
    note:
      'ロックされた bootloader にはパッチ済みイメージを書き込めません。アンロックは端末を初期化するので、先にアンロックしてからインストールしてください。',
  },

  download: {
    kicker: 'ダウンロード',
    title: 'マネージャーを入手',
    lead: 'APK はこのリポジトリの GitHub Actions がビルドします。各リリースに SHA-256 が付きます。',
    latest: '最新リリース',
    loading: '最新タグを取得しています…',
    unavailable: 'GitHub に到達できませんでした。リリースページを直接開いてください。',
    version: 'バージョン',
    size: 'サイズ',
    published: '公開日',
    source: '取得元',
    mirror: 'ミラー',
    noMirror: 'ミラーを使わない',
    mirrorNote: 'お使いの回線で github.com が遅い場合はミラーを使ってください。',
    direct: 'GitHub Releases',
    sha: 'SHA-256',
    shaSums: 'チェックサム (SHA256SUMS)',
    signingKey: '公式 V2 署名証明書 SHA-256',
    kmiBundled: '8 つの GKI カーネルモジュールをすべて APK に内蔵',
    copy: 'コピー',
    copied: 'コピー済み',
    checksum: 'ダウンロードの検証',
    checksumBody:
      'ダウンロードしたファイルのダイジェストを下の値と比較してください。Windows では certutil -hashfile <ファイル> SHA256。',
  },

  mock: {
    time: '21:36',
    title: 'XenonSU',
    working: '稼働中',
    version: 'バージョン 10200-1',
    lkm: 'LKM',
    superuser: 'スーパーユーザー',
    modules: 'モジュール',
    managerVersion: 'マネージャー',
    managerValue: 'v1.2.0 (10200-1)',
    kernelVersion: 'カーネル',
    kernelValue: '6.6.118-android15-8-lunarkernel',
    device: 'デバイス',
    deviceValue: 'REDMI K90',
    selinux: 'SELinux',
    selinuxValue: '強制 · Strict',
    tabHome: 'ホーム',
    tabSuperuser: 'スーパーユーザー',
    tabModules: 'モジュール',
    tabSettings: '設定',
    stealthTitle: 'Stealth v2',
    stealthSubtitle: 'カーネル隠蔽・選択 UID のみ',
    stealthProtected: '保護アプリ',
    stealthPaths: 'カスタムパス',
    stealthBlocked: 'ブロック数',
    stealthRadar: 'プローブレーダー・リアルタイム',
  },

  footer: {
    tagline: 'ColorOS 17 のコンポーネントライブラリで作り直した KernelSU マネージャー。',
    product: 'プロダクト',
    resources: 'リソース',
    project: 'プロジェクト',
    docs: 'ドキュメント',
    download: 'ダウンロード',
    releases: 'リリース',
    source: 'ソースコード',
    issues: 'Issues',
    community: 'コミュニティ',
    licence: 'ライセンス',
    built: 'GPL-3.0。このサイトが説明しているリポジトリからビルドされています。',
    credits: 'KernelSU と COUI の上に構築。',
  },

  docs: {
    title: 'ドキュメント',
    onThisPage: 'このページ',
    prev: '前へ',
    next: '次へ',
    backHome: 'xenonsu.cn に戻る',
    edit: 'ソース',
    notFound: 'そのページは存在しません。',
    notFoundBody: 'アドレスが変わった可能性があります。索引からどうぞ。',
    sectionGuide: 'ガイド',
    sectionProject: 'プロジェクト',
    legacy: '旧サイト',
    search: 'ドキュメントを検索…',
    searchEmpty: '一致するページがありません。',
    copy: 'コピー',
    copied: 'コピー済み',
  },

  announcement: {
    kicker: 'お知らせ',
    close: '閉じる',
    confirm: '了解',
    changelog: 'v1.2.0 更新履歴',
  },
};
