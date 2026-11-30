import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Logo } from './Marks';
import { useLang, useSwitchLang } from '../lib/useLang';
import { useTheme, type ThemeMode } from '../lib/theme';
import { LANGS, LANG_LABEL, type Lang } from '../i18n/types';
import './Nav.css';

// Three-state cycling looks right and is not: when the OS preference is light,
// 'auto' already resolves to light, so the first click (auto -> light) changes
// nothing on screen and the button appears dead until a second press. The
// control now flips the *resolved* value, so one press is always one visible
// change. 'auto' remains the untouched initial state.

export function Nav() {
  const { lang, dict } = useLang();
  const switchLang = useSwitchLang();
  const { mode, resolved, setMode } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [sheet, setSheet] = useState(false);
  const loc = useLocation();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => setSheet(false), [loc.pathname]);

  useEffect(() => {
    document.body.style.overflow = sheet ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [sheet]);

  const to = (p: string) => (p === '/' ? `/${lang}` : `/${lang}${p}`);

  const themeLabel =
    mode === 'auto' ? dict.nav.themeAuto : mode === 'light' ? dict.nav.themeLight : dict.nav.themeDark;

  return (
    <>
            {/* `nav--sheet` gives the bar the same material as `nav--scrolled`, so the
          header is frosted while the menu is open even at the very top of the page,
          where there is nothing scrolling under it yet. */}
      <header className={`nav${scrolled ? ' nav--scrolled' : ''}${sheet ? ' nav--sheet' : ''}`}>
        <div className="nav__inner shell">
          <Link to={to('/')} className="nav__brand" aria-label="XenonSU">
            <Logo size={26} />
            <span>XenonSU</span>
          </Link>

          <nav className="nav__links" aria-label="primary">
            <NavLink to={to('/')} end className={({ isActive }) => (isActive ? 'is-on' : undefined)}>
              {dict.nav.product}
            </NavLink>
            <NavLink to={to('/docs')} className={({ isActive }) => (isActive ? 'is-on' : undefined)}>
              {dict.nav.docs}
            </NavLink>
            <NavLink to={to('/download')} className={({ isActive }) => (isActive ? 'is-on' : undefined)}>
              {dict.nav.download}
            </NavLink>
            <a href="https://github.com/MineACEx/XenonSU" target="_blank" rel="noreferrer noopener">
              {dict.nav.github}
            </a>
          </nav>

          <div className="nav__tools">
            <div className="nav__lang" role="group" aria-label={dict.nav.language}>
              {LANGS.map(l => (
                <button
                  key={l}
                  type="button"
                  className={`nav__langbtn${l === lang ? ' is-on' : ''}`}
                  onClick={() => switchLang(l as Lang)}
                  aria-pressed={l === lang}
                >
                  {l === 'zh' ? '中' : l === 'ja' ? '日' : 'EN'}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="nav__icon"
              onClick={() => setMode(resolved === 'dark' ? 'light' : 'dark')}
              aria-label={`${dict.nav.theme}: ${themeLabel}`}
              title={themeLabel}
            >
              <ThemeGlyph mode={mode} />
            </button>

            <button
              type="button"
              className="nav__burger"
              onClick={() => setSheet(s => !s)}
              aria-expanded={sheet}
              aria-label={sheet ? dict.nav.close : dict.nav.menu}
            >
              <span className={`nav__burgerbox${sheet ? ' is-open' : ''}`}>
                <i />
                <i />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {sheet && (
          <motion.div
            className="sheet"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="sheet__inner shell">
              <Link to={to('/')}>{dict.nav.product}</Link>
              <Link to={to('/docs')}>{dict.nav.docs}</Link>
              <Link to={to('/download')}>{dict.nav.download}</Link>
              <a href="https://github.com/MineACEx/XenonSU" target="_blank" rel="noreferrer noopener">
                {dict.nav.github}
              </a>
              <div className="sheet__langs">
                {LANGS.map(l => (
                  <button
                    key={l}
                    type="button"
                    className={`sheet__lang${l === lang ? ' is-on' : ''}`}
                    onClick={() => switchLang(l as Lang)}
                  >
                    {LANG_LABEL[l as Lang]}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function ThemeGlyph({ mode }: { mode: ThemeMode }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {mode === 'auto' && (
        <>
          <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12 3.8v16.4A8.2 8.2 0 0 0 12 3.8Z" fill="currentColor" />
        </>
      )}
      {mode === 'light' && (
        <>
          <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4L17 7M7 17l-1.6 1.6"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </>
      )}
      {mode === 'dark' && (
        <path
          d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.4 8.4 0 1 0 10.8 10.8Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
