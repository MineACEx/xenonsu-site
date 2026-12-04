import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { useLang } from '../lib/useLang';
import { openAnnouncementDialog } from './Announcement';
import './Hero.css';

export function Hero() {
  const { lang, dict } = useLang();

  const isCjk = /[\u3040-\u30ff\u4e00-\u9fff]/.test(dict.hero.title);
  const isAccentWord = (w: string, i: number) =>
    /\broot\b/i.test(dict.hero.title) ? /^root\b/i.test(w.trim()) : i === 0;

  const words = dict.hero.title.split('|').flatMap(part =>
    /[\u3040-\u30ff\u4e00-\u9fff]/.test(part) ? [part] : part.split(' ').filter(Boolean),
  );

  return (
    <section className="hero shell" data-story="hero">
      <div className="hero__center">
        <motion.button
          type="button"
          className="hero__eyebrow"
          onClick={openAnnouncementDialog}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="hero__dot" />
          <span>{dict.hero.eyebrow}</span>
          <span className="hero__eyebrow-sep" aria-hidden="true" />
          <span className="hero__eyebrow-ver">{dict.announcement.changelog}</span>
        </motion.button>

        <h1 className="hero__title">
          {words.map((w, i) => (
            <span className="hero__word" key={i}>
              <motion.span
                data-grad={isAccentWord(w, i) ? 'true' : undefined}
                initial={{ y: isCjk ? '0.32em' : '106%', opacity: isCjk ? 0 : 1 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{
                  duration: 0.85,
                  ease: [0.16, 1, 0.3, 1],
                  delay: 0.08 + i * 0.06,
                }}
              >
                {w}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          className="hero__lead"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1], delay: 0.22 }}
        >
          {dict.hero.lead}
        </motion.p>

        <motion.div
          className="hero__actions"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
        >
          <Link className="pill pill--solid pill--lift hero__cta" to={`/${lang}/download`}>
            {dict.hero.primary}
            <ArrowRight />
          </Link>
          <Link className="pill pill--ghost" to={`/${lang}/docs`}>
            {dict.hero.secondary}
          </Link>
          <a
            className="pill pill--ghost hero__legacy"
            href={dict.hero.legacyHref}
            target="_blank"
            rel="noreferrer noopener"
          >
            {dict.hero.legacy}
          </a>
        </motion.div>

        <motion.p
          className="hero__meta"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.48 }}
        >
          {dict.hero.meta}
        </motion.p>
      </div>

      <motion.div
        className="hero__cue"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.8 }}
        aria-hidden="true"
      >
        <span>{dict.stage.scroll}</span>
        <i />
      </motion.div>
    </section>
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
