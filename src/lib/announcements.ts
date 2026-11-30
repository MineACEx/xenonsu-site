import MarkdownIt from 'markdown-it';
import type { Lang } from '../i18n/types';

/**
 * Announcements are ordinary markdown files in the repository.
 *
 * Bundled with the rest of the content so an announcement can be written, committed
 * and published without a rebuild step of its own, and so the dialog has nothing to
 * fetch when it opens — a modal that shows a spinner for 200 ms feels broken.
 */
const RAW = import.meta.glob('../content/announcements/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const md = new MarkdownIt({ html: false, linkify: true, typographer: false });

export interface Announcement {
  id: string;
  date: string;
  title: string;
  html: string;
}

function parseFrontmatter(raw: string): { body: string; meta: Record<string, string> } {
  const meta: Record<string, string> = {};
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw);
  if (!m) return { body: raw, meta };
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([a-zA-Z]+):\s*(.+)$/.exec(line.trim());
    if (kv) meta[kv[1]] = kv[2].trim();
  }
  return { body: raw.slice(m[0].length), meta };
}

/** Rewrite root-relative links so they survive the deployment prefix. */
function rewriteLinks(html: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return html.replace(/<a\b([^>]*)>/g, (whole, attrs: string) => {
    const href = /\bhref="([^"]*)"/.exec(attrs)?.[1];
    if (!href) return whole;
    if (!href.startsWith('/')) {
      // Relative links inside an announcement would resolve against the current
      // route, which is not where the target lives.
      if (/^(https?:|mailto:|#)/i.test(href)) {
        return `<a${attrs.replace(/\bhref="[^"]*"/, `href="${href}" target="_blank" rel="noreferrer noopener"`)}>`;
      }
      return `<a${attrs.replace(/\bhref="[^"]*"/, `href="${base}/${href}"`)}>`;
    }
    return `<a${attrs.replace(/\bhref="\/(?!\/)/, `href="${base}/`)}>`;
  });
}

export function loadAnnouncement(lang: Lang): Announcement | null {
  const raw = RAW[`../content/announcements/${lang}.md`];
  if (!raw) return null;

  const { body, meta } = parseFrontmatter(raw);
  return {
    id: meta.id ?? 'announcement',
    date: meta.date ?? '',
    title: meta.title ?? 'Announcement',
    html: rewriteLinks(md.render(body)),
  };
}

/** Whether this browser has already dismissed the current announcement. */
export function wasDismissed(id: string): boolean {
  try {
    return localStorage.getItem(`xenonsu.announcement.${id}`) === '1';
  } catch {
    return false;
  }
}

export function dismiss(id: string): void {
  try {
    localStorage.setItem(`xenonsu.announcement.${id}`, '1');
  } catch {
    /* private mode: the dialog simply reappears next visit */
  }
}
