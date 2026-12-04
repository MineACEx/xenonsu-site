import generated from './release.gen.json';

export interface ReleaseAsset {
  name: string;
  size: number;
  url: string;
}

export interface ReleaseInfo {
  tag: string;
  name: string;
  publishedAt: string;
  apk: ReleaseAsset | null;
  sums: ReleaseAsset | null;
  kmi: ReleaseAsset[];
  source: 'live' | 'fallback';
}

const REPO = 'MineACEx/XenonSU';

/**
 * Last known release, regenerated on every build.
 *
 * The site must render a working download on a cold cache, offline, and when the
 * anonymous GitHub API rate limit (60 requests/hour per IP) is exhausted — which
 * it will be, because every visitor to a popular page shares the same exit IP in
 * some networks. The live fetch only ever improves on this.
 *
 * Hard-coding those numbers meant the fallback showed last release's size and date
 * until someone remembered to edit it. `scripts/release-fallback.mjs` now asks
 * GitHub for the latest release before each build and rewrites the JSON below, and
 * leaves the committed copy alone when the request fails — so shipping a release
 * is the only step needed for this file to catch up.
 */
const GEN = generated as {
  tag: string;
  name: string;
  publishedAt: string;
  apk: ReleaseAsset | null;
  sums: ReleaseAsset | null;
  kmi: string[];
};

const FALLBACK: ReleaseInfo = {
  tag: GEN.tag,
  name: GEN.name,
  publishedAt: GEN.publishedAt,
  apk: GEN.apk,
  sums: GEN.sums,
  kmi: GEN.kmi.map(name => ({
    name,
    size: 0,
    url: `https://github.com/${REPO}/releases/latest/download/${name}`,
  })),
  source: 'fallback',
};

const CACHE_KEY = 'xenonsu.release.v1';
const TTL = 1000 * 60 * 30;

export async function fetchRelease(): Promise<ReleaseInfo> {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (raw) {
      const cached = JSON.parse(raw) as { at: number; data: ReleaseInfo };
      if (Date.now() - cached.at < TTL) return cached.data;
    }
  } catch {
    /* storage is optional */
  }

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      signal: ctrl.signal,
      headers: { Accept: 'application/vnd.github+json' },
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(String(res.status));

    const j = (await res.json()) as {
      tag_name: string;
      name: string;
      published_at: string;
      assets: { name: string; size: number; browser_download_url: string }[];
    };

    const assets = j.assets.map(a => ({ name: a.name, size: a.size, url: a.browser_download_url }));
    const data: ReleaseInfo = {
      tag: j.tag_name,
      name: j.name || j.tag_name,
      publishedAt: j.published_at,
      // Prefer the plain name; the versioned duplicate is byte-identical.
      apk: assets.find(a => /^XenonSU-release\.apk$/i.test(a.name)) ?? assets.find(a => /\.apk$/i.test(a.name)) ?? null,
      sums: assets.find(a => /SHA256SUMS$/i.test(a.name)) ?? null,
      kmi: assets.filter(a => a.name.endsWith('.ko')),
      source: 'live',
    };

    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data }));
    } catch {
      /* no-op */
    }
    return data;
  } catch {
    return FALLBACK;
  }
}

export function formatBytes(n: number): string {
  if (!n) return '—';
  const mb = n / 1024 / 1024;
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${(n / 1024).toFixed(0)} KB`;
}

export function formatDate(iso: string, lang: string): string {
  try {
    return new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : lang === 'ja' ? 'ja-JP' : 'en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export const REPO_PATH = REPO;

/**
 * Version-independent download URLs.
 *
 * `releases/latest/download/<asset>` is a redirect GitHub maintains itself, so the
 * link keeps working across releases without the site knowing the tag. The
 * version-aware URL from the API is still fetched for display (size, date), but it
 * is never used as the href: a stale build of the site would otherwise pin readers
 * to an old release.
 */
export const LATEST_APK_URL = `https://github.com/${REPO}/releases/latest/download/XenonSU-release.apk`;
export const LATEST_SUMS_URL = `https://github.com/${REPO}/releases/latest/download/SHA256SUMS`;

/**
 * Download mirrors, in preference order.
 *
 * gh.catmak.name is a git-protocol mirror: it rewrites clone URLs, and asking it
 * for a release asset returns an HTML error page — which is exactly the "invalid
 * input" a reader hits when they click a mirrored .apk. These hosts proxy release
 * assets instead.
 */
export interface Mirror {
  id: string;
  label: string;
  /** Prefix that is prepended to the full github.com URL. */
  prefix: string;
}

/**
 * Download mirrors, in preference order.
 *
 * gh.catmak.name is deliberately absent: it proxies the git protocol, so asking
 * it for a release asset returns an HTML error page — the "invalid input" a
 * reader sees after clicking a mirrored .apk. These hosts proxy release assets.
 *
 * More than one is listed because any single proxy goes down eventually; the
 * first is the default and the rest are offered as fallbacks.
 */
export const MIRRORS: Mirror[] = [
  { id: 'ghfast', label: 'ghfast.top', prefix: 'https://ghfast.top/' },
  { id: 'ghproxy', label: 'gh-proxy.com', prefix: 'https://gh-proxy.com/' },
  { id: 'ghp', label: 'ghproxy.net', prefix: 'https://ghproxy.net/' },
  { id: 'moeyy', label: 'moeyy.cn', prefix: 'https://github.moeyy.xyz/' },
];

export function mirrorUrl(url: string, prefix: string): string {
  return prefix + url;
}
export const RELEASES_URL = `https://github.com/${REPO}/releases`;
export const SOURCE_URL = `https://github.com/${REPO}`;
