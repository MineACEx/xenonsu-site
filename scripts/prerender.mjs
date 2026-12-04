/**
 * Static snapshots and sitemap generator for crawlers.
 */
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const contentRoot = join(root, 'src', 'content', 'docs');

const LANGS = ['en', 'zh', 'ja'];
const HREFLANG = { en: 'en', zh: 'zh-CN', ja: 'ja' };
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
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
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
        .replace(/\s+/g, ' '),
    );
  }
  return out;
}

function build({ title, heading, description, text, url, suffix }) {
  const alternates =
    LANGS.map(
      l =>
        `    <link rel="alternate" hreflang="${HREFLANG[l]}" href="${SITE}/${l}${suffix}" />`,
    ).join('\n') +
    `\n    <link rel="alternate" hreflang="x-default" href="${SITE}/en${suffix}" />`;

  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, '<title>' + esc(title) + '</title>')
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      '<meta name="description" content="' + esc(description) + '" />',
    )
    .replace(/<meta property="og:title"[^>]*>/, '<meta property="og:title" content="' + esc(title) + '" />')
    .replace(
      /<meta property="og:description"[^>]*>/,
      '<meta property="og:description" content="' + esc(description) + '" />',
    )
    .replace(/<meta property="og:url"[^>]*>/, '<meta property="og:url" content="' + url + '" />')
    .replace(
      /<link rel="canonical"[^>]*>/,
      `<link rel="canonical" href="${url}" />\n${alternates}`,
    );

  const body = text
    .slice(0, 12)
    .map(p => '        <p>' + esc(p) + '</p>')
    .join('\n');

  const snapshot =
    '<div id="root"><div class="seo-snapshot">\n' +
    '        <h1>' +
    esc(heading || title) +
    '</h1>\n' +
    body +
    '\n      </div></div>';

  html = html.replace('<div id="root"></div>', snapshot);
  return html;
}

const sitemapUrls = [];

async function writeRoute(route, payload) {
  const target = route === '' ? join(dist, 'index.html') : join(dist, route, 'index.html');
  const url = `${SITE}/${route}`;
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, build({ ...payload, url }), 'utf8');
  sitemapUrls.push(url);
}

let written = 0;

for (const lang of LANGS) {
  await writeRoute(lang, {
    title: 'XenonSU',
    heading: 'XenonSU',
    description:
      'XenonSU — upstream KernelSU supercall ABI compatible, with built-in Stealth v2 kernel hiding and a ColorOS 17 COUI manager.',
    text: [
      'XenonSU',
      'A KernelSU manager rebuilt on ColorOS 17 COUI with built-in Stealth v2 kernel hiding.',
      'Bundled LKM across Android 12–17 (5.10 to 6.18).',
    ],
    suffix: '',
  });

  await writeRoute(`${lang}/download`, {
    title: 'Download · XenonSU',
    heading: 'Download XenonSU',
    description:
      'Download XenonSU Manager APK with all 8 GKI LKM modules bundled and verify with SHA256SUMS.',
    text: [
      'Download XenonSU Manager APK',
      'All 8 GKI kernel modules from android12-5.10 to android17-6.18 bundled inside a single APK.',
    ],
    suffix: '/download',
  });

  await writeRoute(`${lang}/docs`, {
    title: 'Docs · XenonSU',
    heading: 'XenonSU Documentation',
    description: 'Guides for installation, LKM mode, Stealth v2 kernel hiding, modules, and appearance.',
    text: ['XenonSU Documentation', 'Installation, LKM mode, Stealth v2, Modules, Superuser, Appearance.'],
    suffix: '/docs',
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
  slugs.sort();
  for (const slug of slugs) {
    const raw = await readFile(join(dir, slug + '.md'), 'utf8').catch(() => null);
    if (!raw) continue;
    const { body: md, title, description } = parseFrontmatter(raw);
    const heading = /^#\s+(.+)$/m.exec(md)?.[1]?.trim() ?? title ?? slug;
    const text = toText(md);
    await writeRoute(lang + '/docs/' + slug, {
      title: `${heading} · XenonSU`,
      heading,
      description: description ?? text[0] ?? '',
      text,
      suffix: '/docs/' + slug,
    });
    written++;
  }
}

const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  sitemapUrls.map(u => `  <url><loc>${u}</loc></url>`).join('\n') +
  '\n</urlset>\n';

await writeFile(join(dist, 'sitemap.xml'), sitemap, 'utf8');
await writeFile(join(root, 'public', 'sitemap.xml'), sitemap, 'utf8');

console.log(`prerender: ${written} document snapshots + sitemap (${sitemapUrls.length} URLs)`);
