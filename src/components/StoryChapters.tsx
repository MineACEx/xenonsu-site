import { useRef, useState, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { Link } from 'react-router-dom';
import { useLang } from '../lib/useLang';
import { Reveal } from './Section';
import './StoryChapters.css';

const COPY = {
  zh: {
    ch1: {
      kicker: '01 · 视觉与表面',
      title: '像原生系统一样，长在你的手机上',
      body: '每一张卡片都采用 G2 连续曲率圆角与 ColorOS 17 COUI 材质，支持凝光视效、莫奈取色、英雄卡自定义背景与 120fps 自由拖拽编排。',
      tabs: ['主页看板', 'Bento 编辑'],
      points: [
        ['G2 连续曲率', '直边与圆角过渡曲率归零，没有生硬折痕'],
        ['4 档自由尺寸', '1×1 / 2×1 / 1×2 / 2×2 随时拖拽互换'],
      ],
    },
    ch2: {
      kicker: '02 · STEALTH V2',
      title: '内核层直接替你回答探测',
      body: '不改系统分区、不依赖外部模块。仅对勾选的非 Root 应用在开机后生效，init 与已授权应用全程硬旁路，5.10 到 6.18 全矩阵零私有偏移。',
      cta: '阅读 Stealth v2 文档',
      hint: '点击下方任意能力，实时查看内核拦截回包',
      rows: [
        {
          code: '-ENOENT',
          desc: '拦截路径与 com.spectrum.xenon 包名探测',
          probe: 'faccessat("/data/adb/ksu") / statx("com.spectrum.xenon")',
          reply: 'return -ENOENT  // 目标 App 看到的是「不存在」而非「拒绝访问」',
        },
        {
          code: 'prop_area',
          desc: '克隆并洗白 13 项敏感属性，不影响本机 ADB',
          probe: 'openat("/dev/__properties__/u:object_r:exported_default_prop:s0")',
          reply: 'redirect -> /data/adb/ksu/stealth_props (verifiedbootstate=green, adbd=stopped)',
        },
        {
          code: 'EROFS',
          desc: 'OverlayFS / TmpFS 分区材质伪装为原厂只读',
          probe: 'statfs("/system") -> f_type == OVERLAYFS_SUPER_MAGIC',
          reply: 'rewrite f_type = EROFS_SUPER_MAGIC_V1 (0xe0f5e1e2)',
        },
        {
          code: 'AF_UNIX',
          desc: '拦截 @magisk / @ksu / @zygisk / @frida 连接',
          probe: 'connect(AF_UNIX, "@magisk" | "@ksu" | "@zygisk" | "@frida")',
          reply: 'return -ECONNREFUSED  // 零痕迹拒连，探针雷达同步记一次命中',
        },
      ],
    },
    ch3: {
      kicker: '03 · 卡片工坊 & AI 实验室',
      title: '不止是授权，更是你的掌上控制台',
      tabs: [
        {
          label: '自定义卡片工坊',
          body: '4 个持久化自定义槽位，所见即所得实时预览。自由搭配四套视觉样式、四种布局与十二个图标，点击即可执行 Root Shell 并回显输出。',
          points: [
            ['一键 Shell 回显', '高频诊断、切配置或快捷入口放到主页'],
            ['主题无缝跟随', '样式配色与圆角规范和原生卡片严格对齐'],
          ],
        },
        {
          label: 'AI 实验室',
          body: '内置免费模型通道，不填 Key 即可使用。自动读取模块文件分析属性冲突、用人话解读模块脚本，并支持刷前 ZIP 内存静态安全审计。',
          points: [
            ['只读白名单工具', '模型只能读取指定模块文件，绝不越权写入'],
            ['供应商自由切换', '支持自定义 OpenAI 兼容接口与盲文思考进度'],
          ],
        },
      ],
    },
    stats: [
      { k: '5.10 – 6.18', v: '8 个内置 GKI 内核模块' },
      { k: '0', v: '私有结构体偏移' },
      { k: '13 项', v: '属性分身洗白字段' },
      { k: 'GPL-3.0', v: '完整开源协议' },
    ],
  },
  en: {
    ch1: {
      kicker: '01 · SURFACE',
      title: 'Built to belong on your phone',
      body: 'Every surface is drawn with ColorOS 17 COUI and G2 continuous-curvature corners — complete with radiance, Monet palettes, custom hero backgrounds and 120fps Bento editing.',
      tabs: ['Home', 'Bento Edit'],
      points: [
        ['G2 continuous curvature', 'Zero-kink superellipse transitions on every card'],
        ['Four Bento sizes', 'Drag to reorder and swap 1×1, 2×1, 1×2, 2×2 live'],
      ],
    },
    ch2: {
      kicker: '02 · STEALTH V2',
      title: 'The kernel answers probes itself',
      body: 'No system-partition edits and no external hiding modules. Active only for selected non-root UIDs after boot, with hard bypass for init and granted apps across Linux 5.10–6.18.',
      cta: 'Read Stealth v2 guide',
      hint: 'Click any capability to inspect its live kernel interception',
      rows: [
        {
          code: '-ENOENT',
          desc: 'Hides root traces and com.spectrum.xenon paths',
          probe: 'faccessat("/data/adb/ksu") / statx("com.spectrum.xenon")',
          reply: 'return -ENOENT  // Target sees "not found", not "permission denied"',
        },
        {
          code: 'prop_area',
          desc: 'Clones and sanitises 13 properties without breaking ADB',
          probe: 'openat("/dev/__properties__/u:object_r:exported_default_prop:s0")',
          reply: 'redirect -> /data/adb/ksu/stealth_props (verifiedbootstate=green, adbd=stopped)',
        },
        {
          code: 'EROFS',
          desc: 'Rewrites OverlayFS / TmpFS statfs magic to stock read-only',
          probe: 'statfs("/system") -> f_type == OVERLAYFS_SUPER_MAGIC',
          reply: 'rewrite f_type = EROFS_SUPER_MAGIC_V1 (0xe0f5e1e2)',
        },
        {
          code: 'AF_UNIX',
          desc: 'Refuses @magisk, @ksu, @zygisk and @frida sockets',
          probe: 'connect(AF_UNIX, "@magisk" | "@ksu" | "@zygisk" | "@frida")',
          reply: 'return -ECONNREFUSED  // Logged once in the 64-entry probe radar',
        },
      ],
    },
    ch3: {
      kicker: '03 · WORKSHOP & AI LAB',
      title: 'More than root — your control deck',
      tabs: [
        {
          label: 'Card Workshop',
          body: 'Four persistent custom slots with live WYSIWYG preview. Pick from 4 styles, 4 layouts and 12 icons — tap any card to run a Root Shell command and echo output inline.',
          points: [
            ['Tap-to-run Root Shell', 'Pin diagnostics, toggles or shortcuts right on Home'],
            ['Native visual parity', 'Follows your global theme and G2 geometry automatically'],
          ],
        },
        {
          label: 'AI Lab',
          body: 'Ships with a built-in free model channel — no API key required. Detects module property conflicts, explains scripts in plain language, and audits ZIPs in memory before flashing.',
          points: [
            ['Read-only allowlist', 'Models inspect module files safely without write access'],
            ['Swappable providers', 'Bring any OpenAI-compatible endpoint whenever you want'],
          ],
        },
      ],
    },
    stats: [
      { k: '5.10 – 6.18', v: '8 GKI modules bundled' },
      { k: '0', v: 'Private struct offsets' },
      { k: '13', v: 'Sanitised shadow props' },
      { k: 'GPL-3.0', v: 'Open-source licence' },
    ],
  },
  ja: {
    ch1: {
      kicker: '01 · サーフェス',
      title: '端末の一部のように馴染む体験',
      body: 'すべての画面を ColorOS 17 の COUI と G2 連続曲率角丸で構築。凝光エフェクト、Monet 配色、ヒーロー背景カスタマイズ、120fps の Bento 編集に対応します。',
      tabs: ['ホーム', 'Bento 編集'],
      points: [
        ['G2 連続曲率', '直線と角が滑らかに繋がり折れ目が出ない設計'],
        ['4 段階サイズ', '1×1 / 2×1 / 1×2 / 2×2 をドラッグで自在に切替'],
      ],
    },
    ch2: {
      kicker: '02 · STEALTH V2',
      title: '探索にはカーネルが直接応答',
      body: 'システム領域の変更も外部モジュールも不要。選択した非 Root UID にのみ起動後適用され、init と許可済みアプリは完全にバイパスします（Linux 5.10〜6.18 全対応）。',
      cta: 'Stealth v2 ガイドを読む',
      hint: '各項目をクリックするとカーネル応答を確認できます',
      rows: [
        {
          code: '-ENOENT',
          desc: 'root 痕跡と com.spectrum.xenon のパス探索を隠蔽',
          probe: 'faccessat("/data/adb/ksu") / statx("com.spectrum.xenon")',
          reply: 'return -ENOENT  // 拒否ではなく「存在しない」として応答',
        },
        {
          code: 'prop_area',
          desc: '13 項目を洗浄した複製を提供、本機の ADB はそのまま',
          probe: 'openat("/dev/__properties__/u:object_r:exported_default_prop:s0")',
          reply: 'redirect -> /data/adb/ksu/stealth_props (verifiedbootstate=green, adbd=stopped)',
        },
        {
          code: 'EROFS',
          desc: 'OverlayFS / TmpFS の statfs を純正読み取り専用に偽装',
          probe: 'statfs("/system") -> f_type == OVERLAYFS_SUPER_MAGIC',
          reply: 'rewrite f_type = EROFS_SUPER_MAGIC_V1 (0xe0f5e1e2)',
        },
        {
          code: 'AF_UNIX',
          desc: '@magisk / @ksu / @zygisk / @frida のソケットを拒否',
          probe: 'connect(AF_UNIX, "@magisk" | "@ksu" | "@zygisk" | "@frida")',
          reply: 'return -ECONNREFUSED  // 64 件リングバッファのレーダーに記録',
        },
      ],
    },
    ch3: {
      kicker: '03 · カード工房 & AI ラボ',
      title: '権限管理を超えたコントロールデッキ',
      tabs: [
        {
          label: 'カード工房',
          body: 'リアルタイムプレビュー付きの 4 つのカスタム枠。4 スタイル・4 レイアウト・12 アイコンを自由に組み合わせ、タップで Root シェルを実行し出力を即表示できます。',
          points: [
            ['ワンタップ Shell 実行', 'よく使う診断コマンドやショートカットをホームに配置'],
            ['テーマ完全追従', '配色も G2 角丸もネイティブカードと完全統一'],
          ],
        },
        {
          label: 'AI ラボ',
          body: 'キー不要の無料モデル経路を内蔵。モジュール間の属性競合判定、スクリプトの分かりやすい解説、導入前 ZIP のメモリ内静的監査を行えます。',
          points: [
            ['読み取り専用許可リスト', '指定モジュールのみ安全に参照し書き込みは一切不可'],
            ['プロバイダー切替', '任意の OpenAI 互換エンドポイントも自由に設定可能'],
          ],
        },
      ],
    },
    stats: [
      { k: '5.10 – 6.18', v: '8 つの内蔵 GKI モジュール' },
      { k: '0', v: '非公開構造体オフセット' },
      { k: '13 項目', v: '洗浄済みシャドウ属性' },
      { k: 'GPL-3.0', v: 'オープンソース' },
    ],
  },
} as const;

const SPRING = { type: 'spring' as const, stiffness: 360, damping: 30, mass: 0.7 };

export function StoryChapters() {
  const { lang } = useLang();
  const c = COPY[lang];
  const base = import.meta.env.BASE_URL;

  const [surfaceTab, setSurfaceTab] = useState(0);
  const [studioTab, setStudioTab] = useState(0);
  const [stealthIdx, setStealthIdx] = useState(0);

  const surfaceSrc = surfaceTab === 0 ? `${base}screens/home.jpg` : `${base}screens/edit.jpg`;
  const studioSrc = studioTab === 0 ? `${base}screens/custom-card.jpg` : `${base}screens/ai-lab.jpg`;
  const studioActive = c.ch3.tabs[studioTab];
  const stealthActive = c.ch2.rows[stealthIdx];

  return (
    <div className="story">
      {/* Chapter 1: Surface & Bento */}
      <section className="chapter shell" data-story="surface">
        <div className="chapter__copy">
          <MotionText>
            <p className="chapter__kicker">{c.ch1.kicker}</p>
            <h2 className="chapter__title">{c.ch1.title}</h2>
            <p className="chapter__body">{c.ch1.body}</p>
          </MotionText>

          <div className="chapter__seg" role="tablist">
            {c.ch1.tabs.map((label, i) => (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={surfaceTab === i}
                className={`chapter__segbtn${surfaceTab === i ? ' is-on' : ''}`}
                onClick={() => setSurfaceTab(i)}
              >
                {surfaceTab === i && (
                  <motion.span layoutId="seg-ch1" className="chapter__segpill" transition={SPRING} />
                )}
                <span>{label}</span>
              </button>
            ))}
          </div>

          <dl className="chapter__points">
            {c.ch1.points.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="chapter__visual">
          <DeviceFrame src={surfaceSrc} alt={c.ch1.tabs[surfaceTab]} badge="COUI 17 · G2" />
        </div>
      </section>

      {/* Chapter 2: Stealth v2 — Dramatic Centered Header + Symmetric Dual Stage */}
      <section className="chapter-center shell" data-story="stealth">
        <MotionText className="chapter-center__head">
          <p className="chapter__kicker chapter__kicker--warm">{c.ch2.kicker}</p>
          <h2 className="chapter__title">{c.ch2.title}</h2>
          <p className="chapter__body">{c.ch2.body}</p>
        </MotionText>

        <div className="chapter-center__grid">
          <div className="chapter__visual">
            <DeviceFrame src={`${base}screens/stealth.jpg`} alt="Stealth v2" accent="warm" badge="Stealth v2 · 5.10–6.18" />
          </div>

          <div className="chapter__copy">
            <p className="chapter__hint">{c.ch2.hint}</p>

            <div className="chapter__rows" role="tablist">
              {c.ch2.rows.map((row, idx) => {
                const isOn = idx === stealthIdx;
                return (
                  <button
                    key={row.code}
                    type="button"
                    role="tab"
                    aria-selected={isOn}
                    className={`chapter__rowbtn${isOn ? ' is-on' : ''}`}
                    onClick={() => setStealthIdx(idx)}
                  >
                    <code>{row.code}</code>
                    <span>{row.desc}</span>
                  </button>
                );
              })}
            </div>

            <div className="chapter__trace" key={stealthActive.code}>
              <div className="chapter__trace-line">
                <em>PROBE</em>
                <code>{stealthActive.probe}</code>
              </div>
              <div className="chapter__trace-line chapter__trace-line--reply">
                <em>KERNEL</em>
                <code>{stealthActive.reply}</code>
              </div>
            </div>

            <Link className="chapter__more" to={`/${lang}/docs/guide/stealth`}>
              {c.ch2.cta} →
            </Link>
          </div>
        </div>
      </section>

      {/* Chapter 3: Card Workshop & AI Lab */}
      <section className="chapter shell" data-story="studio">
        <div className="chapter__copy">
          <MotionText>
            <p className="chapter__kicker">{c.ch3.kicker}</p>
            <h2 className="chapter__title">{c.ch3.title}</h2>
          </MotionText>

          <div className="chapter__seg" role="tablist">
            {c.ch3.tabs.map((t, i) => (
              <button
                key={t.label}
                type="button"
                role="tab"
                aria-selected={studioTab === i}
                className={`chapter__segbtn${studioTab === i ? ' is-on' : ''}`}
                onClick={() => setStudioTab(i)}
              >
                {studioTab === i && (
                  <motion.span layoutId="seg-ch3" className="chapter__segpill" transition={SPRING} />
                )}
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          <p className="chapter__body" key={studioActive.label}>
            {studioActive.body}
          </p>

          <dl className="chapter__points">
            {studioActive.points.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="chapter__visual">
          <DeviceFrame src={studioSrc} alt={studioActive.label} badge="v1.2.0 · 10200-1" />
        </div>
      </section>

      {/* Clean 4-column typographic metrics band */}
      <section className="story__metrics shell" data-story="hero">
        <Reveal>
          <ul className="metrics">
            {c.stats.map(s => (
              <li key={s.k}>
                <b>{s.k}</b>
                <span>{s.v}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>
    </div>
  );
}

/** Text-only entrance — never wraps backdrop-filter cards, so blur stays 100% solid. */
function MotionText({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Interactive 3D spring-tilt + scroll-parallax real device frame with ambient dark halo. */
function DeviceFrame({
  src,
  alt,
  accent = 'cool',
  badge,
}: {
  src: string;
  alt: string;
  accent?: 'cool' | 'warm';
  badge?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [26, -26]);

  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [11, -11]), { stiffness: 240, damping: 22 });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), { stiffness: 240, damping: 22 });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    mx.set(px);
    my.set(py);
    ref.current?.style.setProperty('--gx', `${(px + 0.5) * 100}%`);
    ref.current?.style.setProperty('--gy', `${(py + 0.5) * 100}%`);
  };

  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ y: parallaxY }}
      className={`device device--${accent}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <span className="device__halo" aria-hidden="true" />
      <motion.div className="device__bezel" style={{ rotateX, rotateY }}>
        <div className="device__screen">
          <motion.img
            key={src}
            src={src}
            alt={alt}
            width={720}
            height={1472}
            loading="lazy"
            draggable={false}
            initial={{ opacity: 0.35, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          />
          <span className="device__glare" aria-hidden="true" />
        </div>
        {badge && <span className="device__float">{badge}</span>}
      </motion.div>
    </motion.div>
  );
}

const CLOSING = {
  zh: {
    kicker: 'V1.2.0 · 10200-1',
    title: '准备好升级你的 Root 体验了吗？',
    body: '单 APK 内置全部 8 个 GKI 内核模块（Android 12–17），兼容上游 KernelSU 生态，五分钟完成切换。',
    primary: '获取 XenonSU',
    secondary: '阅读安装指南',
  },
  en: {
    kicker: 'V1.2.0 · 10200-1',
    title: 'Ready for a manager that belongs on your phone?',
    body: 'All 8 GKI kernel modules (Android 12–17) ship inside one APK, fully compatible with upstream KernelSU.',
    primary: 'Get XenonSU',
    secondary: 'Installation guide',
  },
  ja: {
    kicker: 'V1.2.0 · 10200-1',
    title: 'Root 体験を、次の質感へ。',
    body: 'Android 12〜17 向けの 8 つの GKI カーネルモジュールを 1 つの APK に内蔵。上流 KernelSU と完全互換です。',
    primary: 'XenonSU を入手',
    secondary: 'インストールガイド',
  },
} as const;

export function ClosingCta() {
  const { lang } = useLang();
  const c = CLOSING[lang];
  return (
    <section className="section shell" data-story="hero">
      <div className="closing">
        <MotionText className="closing__inner">
          <p className="closing__kicker">{c.kicker}</p>
          <h2 className="closing__title">{c.title}</h2>
          <p className="closing__body">{c.body}</p>
          <div className="closing__actions">
            <Link className="pill pill--solid pill--lift hero__cta" to={`/${lang}/download`}>
              {c.primary}
            </Link>
            <Link className="pill pill--ghost" to={`/${lang}/docs/guide/installation`}>
              {c.secondary}
            </Link>
          </div>
        </MotionText>
      </div>
    </section>
  );
}
