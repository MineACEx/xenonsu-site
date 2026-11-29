/**
 * Static snapshots for crawlers.
 *
 * The site is a client-rendered SPA, so every deep link used to answer with
 * GitHub Pages' 404.html — status 404, 43 characters of visible text, no
 * description. Crawlers that respect status codes never index that, and Bing's
 * rendering budget will not cover 39 pages anyway.
 *
 * This writes a real file for each route: status 200, the page's own title and
 * description, and the document's opening text as plain markup inside #root.
 * React replaces that markup on mount, so a reader sees no difference, but a
 * crawler sees the actual words on the page.
 */
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const contentRoot = join(root, 'src', 'content', 'docs');

const LANGS = ['en', 'zh', 'ja'];
const SITE = 'https://xenonsu.cn';

const template = await readFile(join(dist, 'index.html'), 'utf8');

const esc = s =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function parseFrontmatter(raw) {
  let body = raw;
  let title = null;
  let description = null;
  const fm = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw);
  if (fm) {
    body = raw.slice(fm[0].length);
    for (const line of fm[1].split(/\r?\n/)) {
      const m = /^(title|description):\s*(.+)$/.exec(line.trim());
      if (!m) continue;
      const v = m[2].trim().replace(/^["']|["']$/g, '');
      if (m[1] === 'title') title = v;
      else description = v;
    }
  }
  return { body, title, description };
}

function toText(md) {
  const out = [];
  let inFence = false;
  for (const line of md.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) { inFence = !inFence; continue; }
    if (inFence) continue;
    const t = line.trim();
    if (!t) continue;
    if (/^<[^>]+>/.test(t) || /^\|/.test(t) || /^[-:]+$/.test(t)) continue;
    out.push(
      t
        .replace(/^#{1,6}\s+/, '')
        .replace(/^[-*+]\s+/, '')
        .replace(/^\d+\.\s+/, '')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/\s+/g, ' ')
    );
  }
  return out;
}

function build({ title, description, text, url }) {
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, '<title>' + esc(title) + '</title>')
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      '<meta name="description" content="' + esc(description) + '" />'
    )
    .replace(/<meta property="og:title"[^>]*>/, '<meta property="og:title" content="' + esc(title) + '" />')
    .replace(/<meta property="og:description"[^>]*>/, '<meta property="og:description" content="' + esc(description) + '" />')
    .replace(/<meta property="og:url"[^>]*>/, '<meta property="og:url" content="' + url + '" />');

  const body = text
    .slice(0, 12)
    .map(p => '        <p>' + esc(p) + '</p>')
    .join('\n');

  const snapshot =
    '<div id="root"><div class="seo-snapshot">\n' +
    '        <h1>' + esc(title) + '</h1>\n' +
    body +
    '\n      </div></div>';

  html = html.replace('<div id="root"></div>', snapshot);
  return html;
}

async function writeRoute(route, payload) {
  const target = route === '' ? join(dist, 'index.html') : join(dist, route, 'index.html');
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, build({ ...payload, url: SITE + '/' + route }), 'utf8');
}

let written = 0;

for (const lang of LANGS) {
  // Language root: https://xenonsu.cn/<lang>/ must answer 200, not 404. The
  // router treats it as the home page, but without a physical file Pages has
  // nothing to serve and falls through to 404.html.
  await writeRoute(lang, {
    title: 'XenonSU',
    description: 'XenonSU — a KernelSU manager rebuilt on the ColorOS 17 component library.',
    text: [
      'XenonSU',
      'A KernelSU manager rebuilt on the ColorOS 17 component library.',
      'Same kernel interface, same module format, same su — only the surface is new.',
    ],
  });

  const dir = join(contentRoot, lang);
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  const slugs = [];
  for (const e of entries) {
    if (e.isFile() && e.name.endsWith('.md')) slugs.push(e.name.replace(/\.md$/, ''));
    if (e.isDirectory() && e.name === 'guide') {
      const gs = await readdir(join(dir, 'guide'));
      for (const g of gs) if (g.endsWith('.md')) slugs.push('guide/' + g.replace(/\.md$/, ''));
    }
  }
  for (const slug of slugs) {
    const raw = await readFile(join(dir, slug + '.md'), 'utf8').catch(() => null);
    if (!raw) continue;
    const { body: md, title, description } = parseFrontmatter(raw);
    const heading = /^#\s+(.+)$/m.exec(md)?.[1]?.trim();
    const text = toText(md);
    await writeRoute(lang + '/docs/' + slug, {
      // The tab and the SERP entry both read simply "XenonSU". The page heading is
      // still the document title inside <h1>, which is where the specificity
      // belongs — a per-page <title> would make every bookmark indistinguishable.
      title: 'XenonSU',
      description: description ?? text[0] ?? '',
      text,
    });
    written++;
  }
}

console.log('prerender: ' + written + ' document snapshots');
