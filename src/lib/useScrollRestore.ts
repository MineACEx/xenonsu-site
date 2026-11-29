import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Top on navigation, restore on back.
 *
 * React Router preserves scroll position on POP by default only if it is told
 * to; and on PUSH it leaves the window where it was, which drops a reader into
 * the middle of a fresh document. Both cases are handled explicitly here rather
 * than with a single scrollTo(0,0) in a route effect.
 */
export function useScrollRestore() {
  const loc = useLocation();

  useEffect(() => {
    // Anchors inside a document must win over the reset.
    if (loc.hash) {
      const el = document.getElementById(loc.hash.slice(1));
      if (el) {
        requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [loc.pathname, loc.hash]);
}
