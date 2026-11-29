import { useNavigate, useParams } from 'react-router-dom';
import { LANGS, isLang, detectLang, type Lang } from '../i18n/types';
import { getDict } from '../i18n';

const KEY = 'xenonsu.lang';

/**
 * The language lives in the URL, not in state.
 *
 * A separate state variable would drift from the address bar the moment someone
 * shares a link, and every internal link would have to remember to carry it.
 * Deriving it from the route means the URL is always the truth.
 */
export function useLang(): { lang: Lang; dict: ReturnType<typeof getDict> } {
  const { lang: raw } = useParams();
  const lang: Lang = isLang(raw) ? raw : 'en';
  return { lang, dict: getDict(lang) };
}

/**
 * Switch language and keep the reader on the same page.
 *
 * The previous version read `window.location.pathname` while the router was
 * already mid-transition, so the prefix could be stripped twice and the reader
 * landed on a route that did not exist. Taking the current params as the source
 * of truth avoids that: whatever the route says is what gets rewritten.
 */
export function useSwitchLang(): (next: Lang) => void {
  const navigate = useNavigate();
  const params = useParams();
  const current = isLang(params.lang) ? params.lang : 'en';
  const splat = params['*'] ?? '';

  return (next: Lang) => {
    if (next === current) return;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* storage is optional */
    }
    const tail = splat ? `/${splat}` : '';
    // Router-relative: BrowserRouter already carries the deployment prefix, so
    // adding it here would double it.
    navigate(`/${next}${tail}${window.location.search}`, { replace: false });
  };
}

/**
 * Language follows the system by default.
 *
 * On first visit the browser's own preference decides which locale the reader
 * lands in — a Chinese system opens the Chinese site without anyone clicking
 * anything. An explicit switch is remembered from then on, so the site never
 * overrides a choice the reader made.
 */
export function bootstrapLang(): void {
  if (typeof window === 'undefined') return;

  // Strip the deployment prefix before looking at the path. On github.io the site
  // lives under /xenonsu-site/, and treating that as the first path segment made
  // the bounce build /zh/xenonsu-site/ — a URL that does not exist.
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  let path = window.location.pathname;
  if (base && path.startsWith(base)) path = path.slice(base.length) || '/';

  if (/^\/(en|zh|ja)(\/|$)/.test(path)) return;

  let stored: string | null = null;
  try {
    stored = localStorage.getItem(KEY);
  } catch {
    /* no-op */
  }

  const target: Lang = isLang(stored ?? undefined)
    ? (stored as Lang)
    : detectLang(navigator.language || navigator.languages?.[0] || null);

  if (target === 'en') return;
  window.location.replace(`${base}/${target}${path === '/' ? '' : path}`);
}

export { LANGS };
