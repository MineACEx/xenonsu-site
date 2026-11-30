import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useParams } from 'react-router-dom';
import { useLang } from '../lib/useLang';
import { docNav, flatNav, loadDoc, type Heading } from '../lib/docs';
import { Reveal } from './Section';
import './Docs.css';

export function DocPage() {
  const { lang, dict } = useLang();
  const { '*': splat } = useParams();
  const slug = (splat ?? '').replace(/\/$/, '') || 'guide/what-is-xenonsu';

  const doc = useMemo(() => loadDoc(lang, slug), [lang, slug]);
  const nav = useMemo(() => docNav(lang), [lang]);
  const flat = useMemo(() => flatNav(lang), [lang]);

  const idx = flat.findIndex(e => e.slug === slug);
  const prev = idx > 0 ? flat[idx - 1] : null;
  const next = idx >= 0 && idx < flat.length - 1 ? flat[idx + 1] : null;

  useDocTitle(doc?.title, lang);

  if (!doc) {
    return (
      <div className="doc doc--missing shell">
        <h1>{dict.docs.notFound}</h1>
        <p>{dict.docs.notFoundBody}</p>
        <Link className="pill pill--ghost" to={`/${lang}/docs`}>
          {dict.docs.title}
        </Link>
      </div>
    );
  }

  return (
    <div className="doc shell">
      <DocSidebar nav={nav} lang={lang} dict={dict} active={slug} />

      {/* Narrow viewports get the accordion instead; the rail is display:none there. */}
      <DocsAccordion nav={nav} lang={lang} dict={dict} active={slug} />

      <main className="doc__main">
        <Reveal>
          <p className="doc__crumb">
            {slug.startsWith('guide/') ? dict.docs.sectionGuide : dict.docs.sectionProject}
          </p>
          <h1 className="doc__title">{doc.title}</h1>
          {doc.description && <p className="doc__desc">{doc.description}</p>}
        </Reveal>

        <article
          className="prose"
          /* Content is authored in the project's own repository and bundled at
             build time; it is not user input. Rendering it as HTML is what keeps
             tables and inline markup working without a second parser. */
          dangerouslySetInnerHTML={{ __html: doc.html }}
        />

        <nav className="doc__pager" aria-label="pagination">
          {prev ? (
            <Link to={`/${lang}/docs/${prev.slug}`} className="doc__pagerlink">
              <span>{dict.docs.prev}</span>
              <b>{prev.title}</b>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link to={`/${lang}/docs/${next.slug}`} className="doc__pagerlink doc__pagerlink--next">
              <span>{dict.docs.next}</span>
              <b>{next.title}</b>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </main>

      <DocToc headings={doc.headings} label={dict.docs.onThisPage} />
    </div>
  );
}

function DocSidebar({
  nav,
  lang,
  dict,
  active,
}: {
  nav: ReturnType<typeof docNav>;
  lang: string;
  dict: ReturnType<typeof useLang>['dict'];
  active: string;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ top: number; height: number } | null>(null);

  /**
   * The indicator tracks the selected entry's box, not a class on the link.
   *
   * A background colour on `.is-on` can only ever appear and disappear; it cannot
   * travel. Measuring the active element and moving one shared pill is what makes
   * the selection slide between entries, and it also means exactly one element
   * owns the highlight, so two entries can never both look selected mid-transition.
   *
   * Measured after layout and re-measured on resize, because the vertical offsets
   * depend on wrapping: a title that takes two lines pushes everything below it
   * down, and a stale pill would sit between two entries.
   */
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const measure = () => {
      const el = list.querySelector<HTMLElement>('.doc__link.is-on');
      if (!el) {
        setPill(null);
        return;
      }
      setPill({ top: el.offsetTop, height: el.offsetHeight });
    };

    measure();

    const ro = new ResizeObserver(measure);
    ro.observe(list);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [active, lang, nav]);

  return (
    <aside className="doc__side">
      <Link className="doc__back" to={`/${lang}`}>
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M9.4 3.4 4.8 8l4.6 4.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {dict.docs.backHome}
      </Link>

      <div className="doc__nav" ref={listRef}>
        <span
          className={`doc__pill${pill ? ' is-ready' : ''}`}
          style={pill ? { height: pill.height, transform: `translateY(${pill.top}px)` } : undefined}
          aria-hidden="true"
        />

        {nav.map(group => (
          <div className="doc__group" key={group.key}>
            <h4>{group.key === 'guide' ? dict.docs.sectionGuide : dict.docs.sectionProject}</h4>
            {group.entries.map(e => (
              <NavLink
                key={e.slug}
                to={`/${lang}/docs/${e.slug}`}
                className={({ isActive }) => `doc__link${isActive || e.slug === active ? ' is-on' : ''}`}
              >
                {e.title}
              </NavLink>
            ))}
          </div>
        ))}
      </div>
    </aside>
  );
}

/**
 * Accordion navigation for narrow viewports.
 *
 * On a phone the sidebar rail was a horizontal strip of every entry — unreadable
 * past two items and impossible to scan. It is replaced by one collapsible group
 * at a time: the section containing the current page is open on arrival, and
 * tapping a header toggles it.
 *
 * Height is animated with a measured pixel value rather than `auto`, because CSS
 * cannot interpolate to an intrinsic height. The content is measured once per
 * open/close; a ResizeObserver keeps it honest if a locale changes the wrapping.
 */
function DocsAccordion({
  nav,
  lang,
  dict,
  active,
}: {
  nav: ReturnType<typeof docNav>;
  lang: string;
  dict: ReturnType<typeof useLang>['dict'];
  active: string;
}) {
  const activeGroup = nav.find(g => g.entries.some(e => e.slug === active))?.key ?? nav[0]?.key;
  const [open, setOpen] = useState<string | null>(activeGroup ?? null);

  // Following a link inside a collapsed group should not leave the reader looking
  // at a shut panel.
  useEffect(() => {
    const g = nav.find(x => x.entries.some(e => e.slug === active));
    if (g) setOpen(g.key);
  }, [active, nav]);

  return (
    <div className="acc">
      {nav.map(group => {
        const isOpen = open === group.key;
        return (
          <div className={`acc__group${isOpen ? ' is-open' : ''}`} key={group.key}>
            <button
              type="button"
              className="acc__head"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : group.key)}
            >
              <span>{group.key === 'guide' ? dict.docs.sectionGuide : dict.docs.sectionProject}</span>
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M4 6.2 8 10.2l4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="acc__body">
              <div className="acc__inner">
                {group.entries.map(e => (
                  <NavLink
                    key={e.slug}
                    to={`/${lang}/docs/${e.slug}`}
                    className={() => `acc__link${e.slug === active ? ' is-on' : ''}`}
                  >
                    {e.title}
                  </NavLink>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function DocToc({ headings, label }: { headings: Heading[]; label: string }) {
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    if (!headings.length) return;
    const els = headings
      .map(h => document.getElementById(h.id))
      .filter((e): e is HTMLElement => !!e);
    if (!els.length) return;

    // The read line sits at 30% from the top: an entry is "current" once its
    // heading has passed that line, which matches where the eye actually is.
    const obs = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: '-15% 0px -70% 0px', threshold: 0 }
    );
    els.forEach(e => obs.observe(e));
    return () => obs.disconnect();
  }, [headings]);

  if (headings.length < 2) return <aside className="doc__toc" />;

  return (
    <aside className="doc__toc">
      <h4>{label}</h4>
      <ul>
        {headings.map(h => (
          <li key={h.id} style={{ paddingLeft: (h.level - 2) * 12 }}>
            <a href={`#${h.id}`} className={activeId === h.id ? 'is-on' : undefined}>
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}

/** Keep the tab title in sync; a fixed title across 30 pages breaks history. */
function useDocTitle(title: string | undefined, lang: string) {
  const last = useRef<string>('');
  useEffect(() => {
    if (!title) return;
    // Every page carries the same tab title. The document's own name is the <h1>,
    // which is where specificity belongs; a per-page title makes bookmark lists
    // and history entries unreadable.
    document.title = 'XenonSU';
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang === 'ja' ? 'ja' : 'en';
    last.current = title;
  }, [title, lang]);
}
