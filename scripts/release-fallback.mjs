/**
 * Refresh the offline release fallback at build time.
 *
 * `src/lib/release.ts` needs a working download before its network call finishes,
 * and it must survive the anonymous GitHub API limit (60 requests/hour per IP,
 * shared by everyone behind the same exit IP). The fallback therefore has to be
 * a real release rather than a placeholder — but hard-coding one means the size
 * and date go stale the moment a release ships.
 *
 * So the fallback is generated: this script asks GitHub for the latest release on
 * every build and writes the answer into `src/lib/release.gen.json`. If the call
 * fails (no network, other reason) the previous file stays exactly as it is, which
 * is why that file is committed instead of ignored — the build never depends on
 * this script succeeding.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'src', 'lib', 'release.gen.json');
const REPO = 'MineACEx/XenonSU';

function previous() {
  try {
    return existsSync(OUT) ? readFileSync(OUT, 'utf8') : null;
  } catch {
    return null;
  }
}

async function latest() {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'xenonsu-site-build' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      signal: ctrl.signal,
      headers,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

const old = previous();

let json;
try {
  const j = await latest();
  const assets = (j.assets ?? []).map(a => ({ name: a.name, size: a.size, url: a.browser_download_url }));
  const apk = assets.find(a => /^XenonSU-release\.apk$/i.test(a.name)) ?? assets.find(a => /\.apk$/i.test(a.name)) ?? null;
  const sums = assets.find(a => /SHA256SUMS$/i.test(a.name)) ?? null;
  json = JSON.stringify(
    {
      tag: j.tag_name,
      name: j.name || j.tag_name,
      publishedAt: j.published_at,
      apk,
      sums,
      kmi: assets.filter(a => a.name.endsWith('.ko')).map(a => a.name),
    },
    null,
    2,
  ) + '\n';
} catch (err) {
  if (old) {
    console.warn(`[release] keeping the committed fallback (${err.message})`);
    process.exit(0);
  }
  console.error(`[release] no fallback available and the API call failed: ${err.message}`);
  process.exit(1);
}

if (old === json) {
  console.log('[release] fallback already current');
} else {
  writeFileSync(OUT, json);
  console.log(`[release] fallback written: ${JSON.parse(json).tag}`);
}
