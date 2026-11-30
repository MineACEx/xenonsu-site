import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Home } from './pages/Home';
import { DownloadPage } from './pages/Download';
import { DocsRoute } from './pages/Docs';
import { ScrollStage } from './components/ScrollStage';
import { Announcement } from './components/Announcement';
import { useScrollRestore } from './lib/useScrollRestore';
import { isLang } from './i18n/types';
import { useEffect } from 'react';

/**
 * The locale is a route *parameter*, not three literal routes.
 *
 * This was the root cause of "the whole site is English and the switcher does
 * nothing". The routes were built as `path={`/${l}`}` from the language list.
 * A literal path registers no params, so `useParams().lang` was always
 * undefined, `useLang()` fell back to English on every URL, and clicking 中
 * navigated to a correct /zh address that still rendered English.
 *
 * One dynamic segment fixes both directions: reads resolve the param, and the
 * switcher writes to a route that actually carries it.
 */
export function App({ onReady }: { onReady?: () => void } = {}) {
  useScrollRestore();

  // Dismiss the pre-paint placeholder once React has committed its first frame —
  // one rAF after mount, so the browser has actually painted the real page.
  useEffect(() => {
    if (!onReady) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(onReady));
    return () => cancelAnimationFrame(id);
  }, [onReady]);

  return (
    <>
      <ScrollStage />
      <Routes>
        <Route path="/" element={<Navigate to="/en" replace />} />
        <Route path="/:lang" element={<LangGate />}>
          <Route index element={<Home />} />
          <Route path="download" element={<DownloadPage />} />
          <Route path="docs/*" element={<DocsRoute />} />
        </Route>
        <Route path="*" element={<Fallback />} />
      </Routes>
    </>
  );
}

/** An unknown first segment is a stale link, not a 404 worth showing. */
function LangGate() {
  const { pathname } = useLocation();
  const first = pathname.split('/')[1];
  if (!isLang(first)) {
    const rest = pathname.split('/').slice(2).join('/');
    return <Navigate to={`/en${rest ? `/${rest}` : ''}`} replace />;
  }
  return (
    <>
      {/* Inside the gate: useLang() reads useParams(), which is only populated
          below a matched route. Mounted outside, the dialog would always render
          the English announcement regardless of the page language. */}
      <Announcement />
      <Outlet />
    </>
  );
}

function Fallback() {
  const { pathname } = useLocation();
  return <Navigate to={`/en${pathname === '/' ? '' : pathname}`} replace />;
}
