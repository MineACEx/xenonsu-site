import { chromium } from 'playwright';

const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errs = [];
p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
p.on('pageerror', e => errs.push('pageerror: ' + e.message));

const out = {};

await p.goto('http://127.0.0.1:4400/zh', { waitUntil: 'networkidle' });
await p.waitForTimeout(1200);

out.features = await p.$$eval('.fcard', els => els.map(e => ({
  t: e.querySelector('.fcard__title')?.textContent,
  glyph: !!e.querySelector('.fcard__glyph svg'),
})));

out.cells = await p.$$eval('.bento__cell', els => els.map(e => e.className));

// Announcement
const annOpen = await p.$('.ann__card');
if (annOpen) {
  out.annTitle = await p.$eval('.ann__title', e => e.textContent);
  out.annH2 = await p.$$eval('.ann__body h2', els => els.map(e => e.textContent));
  out.annId = await p.$eval('.ann__date', e => e.getAttribute('datetime'));
} else {
  out.annTitle = null;
}

// Mock versions
out.mock = await p.$$eval('.phone__hero span', els => els.map(e => e.textContent));
out.mockRows = await p.$$eval('.phone__row span', els => els.map(e => e.textContent));

// Download
await p.goto('http://127.0.0.1:4400/zh/download', { waitUntil: 'networkidle' });
await p.waitForTimeout(1500);
out.dlVersion = await p.$$eval('.dl__version', els => els.map(e => e.textContent));
out.dlFacts = await p.$$eval('.dl__facts b', els => els.map(e => e.textContent));
out.dlHref = await p.$eval('.dl__cta', e => e.getAttribute('href'));

// Docs stealth page
await p.goto('http://127.0.0.1:4400/zh/docs/guide/stealth', { waitUntil: 'networkidle' });
await p.waitForTimeout(800);
out.stealthTitle = await p.$eval('.doc__title, h1', e => e.textContent).catch(() => null);
out.stealthH2 = await p.$$eval('.prose h2', els => els.map(e => e.textContent));
out.sidebar = await p.$$eval('.doc__nav a, .doc__nav span', els => els.slice(0, 12).map(e => e.textContent.trim()));

out.errors = errs;
console.log(JSON.stringify(out, null, 2));
await b.close();