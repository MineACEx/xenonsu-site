import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLang } from '../lib/useLang';
import { dismiss, loadAnnouncement, wasDismissed } from '../lib/announcements';
import './Announcement.css';

/**
 * Announcement dialog.
 *
 * Rendered through a portal so it sits outside the page's stacking and transform
 * contexts: several sections animate with `transform`, and a fixed-position child
 * inside one of those would be positioned against that ancestor instead of the
 * viewport.
 *
 * The scrim's blur is animated by transitioning `backdrop-filter` together with
 * opacity. Browsers cannot interpolate from `none`, so the rest state is an
 * explicit `blur(0px)` rather than `none` — without that the blur would pop in at
 * full strength on the first frame of the open.
 */
export const OPEN_ANNOUNCEMENT_EVENT = 'xenonsu:open-announcement';

export function openAnnouncementDialog() {
  window.dispatchEvent(new CustomEvent(OPEN_ANNOUNCEMENT_EVENT));
}

export function Announcement() {
  const { lang, dict } = useLang();
  const data = loadAnnouncement(lang);

  // null until the mount effect has read localStorage: reading it during render
  // would make the server and client disagree.
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setMounted(true);
    if (!data) return;
    if (!wasDismissed(data.id)) setOpen(true);

    const onReopen = () => {
      setLeaving(false);
      setOpen(true);
    };
    window.addEventListener(OPEN_ANNOUNCEMENT_EVENT, onReopen);
    return () => window.removeEventListener(OPEN_ANNOUNCEMENT_EVENT, onReopen);
  }, [data]);

  const close = useCallback(() => {
    if (!data) return;
    // Kept mounted until the closing transition finishes, otherwise the scrim
    // disappears instantly and the blur has nothing to animate out of.
    setLeaving(true);
    dismiss(data.id);
    window.setTimeout(() => {
      setOpen(false);
      setLeaving(false);
      lastFocus.current?.focus?.();
    }, 260);
  }, [data]);

  // Escape to close, and focus is moved into the dialog so a keyboard user is not
  // left behind the scrim.
  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement as HTMLElement | null;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);

    const t = window.setTimeout(() => cardRef.current?.focus(), 60);

    // The page behind a modal must not scroll while it is open.
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKey);
      window.clearTimeout(t);
      document.body.style.overflow = prev;
    };
  }, [open, close]);

  if (!mounted || !open || !data) return null;

  return createPortal(
    <div className={`ann${leaving ? ' is-leaving' : ''}`} role="presentation">
      <div className="ann__scrim" onClick={close} aria-hidden="true" />

      <div
        className="ann__card"
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ann-title"
        tabIndex={-1}
      >
        <header className="ann__head">
          <div>
            <p className="ann__kicker">{dict.announcement.kicker}</p>
            <h2 id="ann-title" className="ann__title">{data.title}</h2>
            {data.date && <time className="ann__date" dateTime={data.date}>{data.date}</time>}
          </div>
        </header>

        <div
          className="ann__body prose"
          /* Authored markdown from this repository, not user input. */
          dangerouslySetInnerHTML={{ __html: data.html }}
        />

        <footer className="ann__foot">
          <button className="pill pill--solid pill--lift ann__ok" type="button" onClick={close}>
            {dict.announcement.confirm}
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
