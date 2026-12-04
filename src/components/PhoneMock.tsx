import { useState } from 'react';
import { motion } from 'motion/react';
import { useLang } from '../lib/useLang';
import './PhoneMock.css';

interface ScreenItem {
  id: string;
  file: string;
  label: { zh: string; en: string; ja: string };
  caption: { zh: string; en: string; ja: string };
}

const SCREENS: ScreenItem[] = [
  {
    id: 'home',
    file: 'screens/home.jpg',
    label: { zh: '主页看板', en: 'Home', ja: 'ホーム' },
    caption: {
      zh: 'ColorOS 17 COUI 玻璃态卡片与 G2 连续曲率圆角，LKM 工作状态一目了然。',
      en: 'ColorOS 17 COUI cards with G2 continuous-curvature corners and live LKM status.',
      ja: 'ColorOS 17 COUI のカードと G2 連続曲率角丸、LKM 稼働状態を一目で確認。',
    },
  },
  {
    id: 'stealth',
    file: 'screens/stealth.jpg',
    label: { zh: '内核隐身', en: 'Stealth v2', ja: 'Stealth v2' },
    caption: {
      zh: '路径 -ENOENT、属性分身洗白、分区材质伪装与抽象 Socket 拦截全部在内核完成。',
      en: 'Path -ENOENT, sanitised property shadow, EROFS spoofing and abstract socket blocking in kernel.',
      ja: 'パス -ENOENT、属性シャドウ、EROFS 偽装、抽象ソケット遮断をすべてカーネル内で完結。',
    },
  },
  {
    id: 'edit',
    file: 'screens/edit.jpg',
    label: { zh: 'Bento 编辑', en: 'Bento Edit', ja: 'Bento 編集' },
    caption: {
      zh: '长按卡片或拖拽手柄自由排序，拖动右下角圆弧即时切换 1×1 / 2×1 / 1×2 / 2×2 尺寸。',
      en: 'Drag to reorder cards and pull the corner arc to swap between 1×1, 2×1, 1×2 and 2×2 sizes.',
      ja: 'ドラッグで並べ替え、右下の弧から 1×1 / 2×1 / 1×2 / 2×2 サイズを自在に切替。',
    },
  },
  {
    id: 'custom-card',
    file: 'screens/custom-card.jpg',
    label: { zh: '卡片工坊', en: 'Card Workshop', ja: 'カード工房' },
    caption: {
      zh: '所见即所得实时预览：四套视觉样式、四种布局、十二个图标，点击即可执行 Root Shell。',
      en: 'Live WYSIWYG preview: 4 styles, 4 layouts, 12 icons, and tap-to-run Root Shell actions.',
      ja: 'リアルタイムプレビュー対応。4 スタイル・4 レイアウト・12 アイコン、タップで Root シェル実行。',
    },
  },
  {
    id: 'ai-lab',
    file: 'screens/ai-lab.jpg',
    label: { zh: 'AI 实验室', en: 'AI Lab', ja: 'AI ラボ' },
    caption: {
      zh: '自带免费模型通道：模块冲突判断、模块脚本解读与刷前 ZIP 内存静态安全审计。',
      en: 'Built-in free model channel for module conflict detection, script explanation, and pre-flash ZIP audit.',
      ja: '無料モデル経路内蔵。モジュール競合判定・スクリプト解説・導入前 ZIP 安全監査に対応。',
    },
  },
];

const SPRING = { type: 'spring' as const, stiffness: 280, damping: 28, mass: 0.9 };

export function PhoneMock() {
  const { lang } = useLang();
  const [active, setActive] = useState(0);
  const base = import.meta.env.BASE_URL;
  const total = SCREENS.length;

  const offsetOf = (idx: number) => {
    let diff = idx - active;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const current = SCREENS[active];

  return (
    <div className="showcase" role="region" aria-label="XenonSU Real Device Screenshots">
      <div className="showcase__tabs" role="tablist">
        {SCREENS.map((s, i) => {
          const isOn = i === active;
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={isOn}
              className={`showcase__tab${isOn ? ' is-on' : ''}`}
              onClick={() => setActive(i)}
            >
              {isOn && (
                <motion.span
                  layoutId="showcase-pill"
                  className="showcase__pill"
                  transition={SPRING}
                  aria-hidden="true"
                />
              )}
              <span>{s.label[lang]}</span>
            </button>
          );
        })}
      </div>

      <div className="showcase__deck">
        {SCREENS.map((s, i) => {
          const off = offsetOf(i);
          const abs = Math.abs(off);
          const visible = abs <= 1;
          const x = off * 250;
          const scale = off === 0 ? 1 : 0.84;
          const rotateY = off * -14;
          const opacity = off === 0 ? 1 : visible ? 0.56 : 0;

          return (
            <motion.button
              key={s.id}
              type="button"
              className={`showcase__card${off === 0 ? ' is-center' : ''}`}
              onClick={() => setActive(i)}
              aria-label={s.label[lang]}
              initial={false}
              animate={{
                x,
                scale,
                rotateY,
                opacity,
                zIndex: off === 0 ? 3 : visible ? 2 : 1,
              }}
              transition={SPRING}
              style={{ pointerEvents: visible ? 'auto' : 'none' }}
            >
              <div className="showcase__bezel">
                <img
                  src={`${base}${s.file}`}
                  alt={s.label[lang]}
                  width={720}
                  height={1472}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  draggable={false}
                />
              </div>
            </motion.button>
          );
        })}
      </div>

      <p className="showcase__caption" key={current.id}>
        {current.caption[lang]}
      </p>
    </div>
  );
}
