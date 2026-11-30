import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import { useLang } from '../lib/useLang';
import { PhoneMock } from './PhoneMock';
import { DayDust } from './DayDust';
import './Hero.css';

export function Hero() {
  const { lang, dict } = useLang();
  const wrap = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  // The hero drifts only. An earlier version also faded it to zero over the
  // first 75% of the scroll, which meant one wheel notch and the headline and
  // device were both gone — the page looked empty before any content arrived.
  // A shallow parallax reads the same but never removes anything.
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0px', reduced ? '0px' : '-60px']);

  // A literal | in the dictionary is an explicit line break, because CJK has no
  // spaces to split on and the two halves read as separate statements.
  const isCjk = /[\u3040-\u30ff\u4e00-\u9fff]/.test(dict.hero.title);
  /**
   * Which word carries the gradient.
   *
   * CJK dictionaries have no spaces, so the whole title is a single "word" and an
   * index check would colour the entire line. This instead looks for the brand
   * token itself — "Root" or "root" — and falls back to the first word only when
   * the title does not contain it.
   */
  const isAccentWord = (w: string, i: number) =>
    /\broot\b/i.test(dict.hero.title) ? /^root\b/i.test(w.trim()) : i === 0;

  const words = dict.hero.title.split('|').flatMap(part =>
    /[\u3040-\u30ff\u4e00-\u9fff]/.test(part) ? [part] : part.split(' ').filter(Boolean),
  );

  return (
    <div className="hero shell" ref={wrap}>
      <DayDust />
      <motion.div className="hero__inner" style={{ y }}>
        <motion.p
          className="hero__eyebrow"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
        >
          <span className="hero__dot" />
          {dict.hero.eyebrow}
        </motion.p>

        <h1 className="hero__title">
          {words.map((w, i) => (
            <span className="hero__word" key={i}>
              <motion.span
                /**
                 * Only the first word carries the gradient.
                 *
                 * The headline is "Root" plus a statement about it; colouring the
                 * whole line would make the accent decorative rather than a
                 * pointer at the subject. Every locale has "Root" first, so the
                 * index is a safe key across all three dictionaries.
                 */
                data-grad={isAccentWord(w, i) ? 'true' : undefined}
                initial={{ y: isCjk ? '0.42em' : '108%', opacity: isCjk ? 0 : 1 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{
                  duration: isCjk ? 1.15 : 1.05,
                  ease: [0.16, 1, 0.3, 1],
                  delay: 0.12 + i * 0.055,
                }}
              >
                {w}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          className="hero__lead"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.34 }}
        >
          {dict.hero.lead}
        </motion.p>

        <motion.div
          className="hero__actions"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.44 }}
        >
          <Link className="pill pill--solid pill--lift hero__cta" to={`/${lang}/download`}>
            {dict.hero.primary}
            <ArrowRight />
          </Link>
          <Link className="pill pill--ghost" to={`/${lang}/docs`}>
            {dict.hero.secondary}
          </Link>
          {/* Escape hatch for low-powered devices: the legacy build is plain HTML
              with no canvas storm and no scroll stage. It belongs next to the
              primary actions, where a reader who is about to give up on the page
              will actually see it. */}
          <a
            className="pill pill--ghost hero__legacy"
            href={dict.hero.legacyHref}
            target="_blank"
            rel="noreferrer noopener"
          >
            {dict.hero.legacy}
          </a>
        </motion.div>

        <motion.ul
          className="hero__facts"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.54 }}
        >
          {dict.hero.facts.map(f => (
            <li key={f.k}>
              <b>{f.k}</b>
              <span>{f.v}</span>
            </li>
          ))}
        </motion.ul>

        <motion.p
          className="hero__meta"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.66 }}
        >
          {dict.hero.meta}
        </motion.p>
      </motion.div>

      <motion.div
        className="hero__device"
        initial={{ opacity: 0, y: 60, rotateX: 12 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
        style={{ perspective: 1200 }}
      >
        <PhoneMock />
      </motion.div>

      <ScrollCue label={dict.stage.scroll} />
    </div>
  );
}

function ScrollCue({ label }: { label: string }) {
  return (
    <motion.div
      className="hero__cue"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.6, duration: 0.8 }}
      aria-hidden="true"
    >
      <span>{label}</span>
      <i />
    </motion.div>
  );
}

function ArrowRight() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3 8h9.4M8.6 4l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
