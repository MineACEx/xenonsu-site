import MarkdownIt from 'markdown-it';
import type { Lang } from '../i18n/types';

/**
 * Documents are bundled as raw text and rendered at request time.
 *
 * The alternative — pre-rendering every page to HTML at build time — would be
 * marginally faster on first paint but would make the table of contents, the
 * cross-locale fallback and the anchor slugs three separate build steps. These
 * documents total under 100 KB, so parsing one on navigation costs less than a
 * single image.
 */
const RAW = import.meta.glob('../content/docs/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export interface DocMeta {
  slug: string; // e.g. 'guide/installation'
  lang: Lang;
  title: string;
  description: string;
  order: number;
}

export interface Heading {
  id: string;
  text: string;
  level: number;
}

export interface Doc extends DocMeta {
  html: string;
  headings: Heading[];
  /** Link to the legacy VitePress build of this document, when it exists. */
  legacyHref: string | null;
}

const ORDER: Record<string, number> = {
  'guide/what-is-xenonsu': 10,
  'guide/installation': 20,
  'guide/lkm': 30,
  'guide/stealth': 35,
  'guide/modules': 40,
  'guide/superuser': 50,
  'guide/appearance': 60,
  'guide/build': 70,
  'guide/faq': 80,
  download: 100,
  community: 110,
};

const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: false,
  breaks: false,
});

/**
 * The markdown was authored for a VitePress site whose guide pages sat at
 * /guide/x. Here every document is under /docs, so relative links have to be
 * rewritten on the way out or half the cross-references 404.
 *
 * Three shapes appear in the source: /guide/slug, /<lang>/guide/slug, and
 * /<lang>/download. Anything with a scheme or a leading # is left alone.
 */
// `community` is a top-level page, not a guide. Listing it inside the same
// capture group made /community resolve to /docs/community, which does not exist.
const DOC_EXT = /^\/((?:guide\/[^?#]+|download|community)\/?)$/;

export function rewriteHref(href: string, lang: Lang): string {
  if (!href || /^(https?:|mailto:|#|\/\/)/i.test(href)) return href;

  const langPrefixed = /^\/(en|zh|ja)\/?(.*)$/.exec(href);
  if (langPrefixed) {
    const [, hrefLang, rest] = langPrefixed;
    if (!rest) return href;
    // A same-locale absolute link is the common case; dropping the prefix lets
    // the reader keep their current language instead of being pinned to one.
    if (hrefLang === lang) return `/${hrefLang}/docs/${rest.replace(/\/$/, '')}`;
    if (DOC_EXT.test(`/${rest}`) || /^(guide|download|community)/.test(rest)) {
      return `/${hrefLang}/docs/${rest.replace(/\/$/, '')}`;
    }
    return href;
  }

  if (DOC_EXT.test(href)) {
    return `/${lang}/docs/${href.replace(/^\//, '').replace(/\/$/, '')}`;
  }
  return href;
}

/** Slugify a heading into a stable anchor. CJK is kept as-is so the anchors read. */
function slug(text: string, used: Set<string>): string {
  const base = text
    .trim()
    .toLowerCase()
    .replace(/[<>]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  const seed = base || 'section';
  let id = seed;
  let n = 2;
  while (used.has(id)) id = `${seed}-${n++}`;
  used.add(id);
  return id;
}

/**
 * Post-process rendered HTML so hrefs match this site's routing.
 *
 * Operates on the whole opening tag rather than splicing strings around the
 * href attribute. The previous version captured (prefix)(href)(") and rebuilt the
 * tag by hand — and forgot to re-emit the captured quote, producing
 * `rel="noreferrer noopener>text</a>`. The browser then swallowed the rest of the
 * card as an attribute value, which is why the community page lost its layout and
 * its button labels.
 */
function rewriteLinks(html: string, lang: Lang): string {
  return html.replace(/<a\b([^>]*)>/g, (whole, attrs: string) => {
    const hrefMatch = /\bhref="([^"]*)"/.exec(attrs);
    if (!hrefMatch) return whole;

    const href = hrefMatch[1];

    // Leave absolute URLs, anchors and protocol-relative URLs alone apart from
    // making sure they open away from the reader.
    if (/^(https?:|mailto:|#|\/\/)/i.test(href)) {
      let next = attrs;
      if (!/\btarget=/.test(next)) next += ' target="_blank"';
      if (!/\brel=/.test(next)) next += ' rel="noreferrer noopener"';
      return `<a${next}>`;
    }

    const rewritten = rewriteHref(href, lang);
    return `<a${attrs.replace(hrefMatch[0], `href="${rewritten}"`)}>`;
  });
}

function parse(raw: string): { body: string; title: string | null; description: string | null } {
  // The source files carry VitePress frontmatter. Only the title and the
  // description are meaningful here; everything else is site configuration that
  // this site replaces with its own layout.
  let body = raw;
  let title: string | null = null;
  let description: string | null = null;

  const fm = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw);
  if (fm) {
    body = raw.slice(fm[0].length);
    for (const line of fm[1].split(/\r?\n/)) {
      const m = /^(title|description):\s*(.+)$/.exec(line.trim());
      if (!m) continue;
      const val = m[2].trim().replace(/^["']|["']$/g, '');
      if (m[1] === 'title') title = val;
      if (m[1] === 'description') description = val;
    }
  }
  return { body, title, description };
}

/** Pull h2/h3 out of the rendered HTML and rewrite them with anchor ids. */
function indexHeadings(html: string): { html: string; headings: Heading[] } {
  const used = new Set<string>();
  const headings: Heading[] = [];
  const replaced = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_all, lvl, inner) => {
    const text = inner.replace(/<[^>]+>/g, '').trim();
    const id = slug(text, used);
    headings.push({ id, text, level: Number(lvl) });
    return `<h${lvl} id="${id}"><a class="doc-anchor" href="#${id}" aria-hidden="true">#</a>${inner}</h${lvl}>`;
  });
  return { html: replaced, headings };
}

const cache = new Map<string, Doc>();

function key(lang: Lang, slug: string) {
  return `${lang}/${slug}`;
}

function rawFor(lang: Lang, slug: string): string | null {
  const direct = `../content/docs/${lang}/${slug}.md`;
  if (RAW[direct]) return RAW[direct];
  // English is the authored original; a missing translation falls back to it
  // rather than showing a 404 for a page that exists upstream.
  const fb = `../content/docs/en/${slug}.md`;
  return RAW[fb] ?? null;
}

export function loadDoc(lang: Lang, slug: string): Doc | null {
  const k = key(lang, slug);
  const hit = cache.get(k);
  if (hit) return hit;

  const raw = rawFor(lang, slug);
  if (!raw) return null;

  const { body, title, description } = parse(raw);
  // The first h1 is the page title; it is rendered by the layout, not the body.
  const withoutH1 = body.replace(/^#\s+.+$/m, '');
  const rendered = md.render(withoutH1);
  const { html, headings } = indexHeadings(rendered);

  const h1 = /^#\s+(.+)$/m.exec(body);
  const linked = rewriteLinks(html, lang);
  const doc: Doc = {
    slug,
    lang,
    title: title ?? h1?.[1]?.trim() ?? slug,
    description: description ?? '',
    order: ORDER[slug] ?? 999,
    html: linked,
    headings,
    // The legacy VitePress site lives at the github.io project path and has the
    // same slug layout, so the mapping is mechanical.
    legacyHref: `https://mineacex.github.io/XenonSU/${lang === 'en' ? '' : `${lang}/`}${slug}`,
  };
  cache.set(k, doc);
  return doc;
}

export interface NavEntry {
  slug: string;
  title: string;
}

export interface NavGroup {
  key: 'guide' | 'project';
  entries: NavEntry[];
}

function discoverSlugs(): string[] {
  const set = new Set<string>();
  for (const p of Object.keys(RAW)) {
    const m = /content\/docs\/[^/]+\/(.+)\.md$/.exec(p);
    if (m) set.add(m[1]);
  }
  return [...set].sort((a, b) => (ORDER[a] ?? 999) - (ORDER[b] ?? 999) || a.localeCompare(b));
}

const SLUGS = discoverSlugs();

export function docNav(lang: Lang): NavGroup[] {
  const guide: NavEntry[] = [];
  const project: NavEntry[] = [];
  for (const slug of SLUGS) {
    const doc = loadDoc(lang, slug);
    if (!doc) continue;
    const entry = { slug, title: doc.title };
    if (slug.startsWith('guide/')) guide.push(entry);
    else project.push(entry);
  }
  return [
    { key: 'guide', entries: guide },
    { key: 'project', entries: project },
  ];
}

/** Flat reading order, for prev/next links. */
export function flatNav(lang: Lang): NavEntry[] {
  return docNav(lang).flatMap(g => g.entries);
}

export interface SearchHit {
  slug: string;
  title: string;
  snippet: string;
}

/** Instant client-side search across bundled markdown docs. */
export function searchDocs(lang: Lang, query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: SearchHit[] = [];
  for (const slug of SLUGS) {
    const doc = loadDoc(lang, slug);
    const raw = rawFor(lang, slug);
    if (!doc || !raw) continue;
    const plain = raw
      .replace(/^---[\s\S]*?---\r?\n?/, '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/[#*`>\[\]()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const titleHit = doc.title.toLowerCase().includes(q);
    const idx = plain.toLowerCase().indexOf(q);
    if (!titleHit && idx < 0) continue;
    const start = idx >= 0 ? Math.max(0, idx - 26) : 0;
    const snippet =
      (start > 0 ? '…' : '') +
      plain.slice(start, start + 88).trim() +
      (start + 88 < plain.length ? '…' : '');
    hits.push({ slug, title: doc.title, snippet });
  }
  return hits.slice(0, 8);
}

export const DEFAULT_DOC = 'guide/what-is-xenonsu';

export { SLUGS };
