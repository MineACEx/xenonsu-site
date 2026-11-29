/**
 * Visual check.
 *
 * Two viewports, because the failures that matter here are viewport-specific:
 * the desktop hero has a device mock that a phone drops, and the docs page
 * switches from a three-column sticky layout to a horizontal scroller below
 * 780 px. Neither shows up if you only ever look at a 1280x800 window.
 *
 * 390x844 is an iPhone 14/15 logical viewport, not a downscaled desktop shot.
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, '.shots');
const base = process.env.BASE ?? 'http://localhost:4319';

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900, dsf: 2 },
  { name: 'mobile', width: 390, height: 844, dsf: 3, mobile: true },
];

const PAGES = [
  { name: 'home', path: '/en' },
  { name: 'home-zh', path: '/zh' },
  { name: 'docs', path: '/en/docs' },
  { name: 'docs-zh', path: '/zh/docs/guide/installation' },
  { name: 'download', path: '/en/download' },
];

await mkdir(outDir, { recursive: true });

// Use the Chrome already on this machine. The bundled Chromium download is a
// 207 MB pull from cdn.playwright.dev, which does not complete from networks
// where that CDN is throttled — and the local Chrome renders identically for
// layout purposes, which is all this script measures.
const browser = await chromium.launch({ channel: 'chrome' });
const errors = [];

for (const vp of VIEWPORTS) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: vp.dsf,
    isMobile: !!vp.mobile,
    hasTouch: !!vp.mobile,
    colorScheme: 'light',
  });

  for (const page of PAGES) {
    const tab = await ctx.newPage();
    tab.on('console', m => {
      if (m.type() === 'error') errors.push(`[${vp.name} ${page.name}] ${m.text()}`);
    });
    tab.on('pageerror', e => errors.push(`[${vp.name} ${page.name}] PAGEERROR ${e.message}`));

    await tab.goto(base + page.path, { waitUntil: 'networkidle', timeout: 30000 });
    // Let the entry transitions settle; a screenshot taken at 0 ms catches the
    // hero mid-reveal and looks broken.
    await tab.waitForTimeout(1800);
    await tab.screenshot({ path: join(outDir, `${vp.name}-${page.name}.png`) });

    // Full-page for the home view lets the whole section rhythm be judged at once.
    if (page.name.startsWith('home')) {
      await tab.screenshot({ path: join(outDir, `${vp.name}-${page.name}-full.png`), fullPage: true });
    }
    await tab.close();
  }

  // Dark mode, desktop only: the tokens differ enough that one check is enough.
  if (!vp.mobile) {
    const tab = await ctx.newPage();
    await tab.addInitScript(() => localStorage.setItem('xenonsu.theme', 'dark'));
    await tab.goto(base + '/en', { waitUntil: 'networkidle' });
    await tab.waitForTimeout(1800);
    await tab.screenshot({ path: join(outDir, 'desktop-home-dark.png') });
    await tab.close();
  }

  await ctx.close();
}

await browser.close();

if (errors.length) {
  console.log('CONSOLE ERRORS:');
  for (const e of [...new Set(errors)]) console.log(' -', e);
} else {
  console.log('no console errors');
}
console.log('shots ->', outDir);
