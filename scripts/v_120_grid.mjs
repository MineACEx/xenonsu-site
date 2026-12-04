import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 900, height: 1000 } });
await p.goto('http://127.0.0.1:4400/zh', { waitUntil: 'networkidle' });
await p.waitForTimeout(800);
const ok = await p.$('.ann__ok'); if (ok) { await ok.click(); await p.waitForTimeout(400); }
await p.$eval('#features', e => e.scrollIntoView());
await p.waitForTimeout(1200);
const rows = await p.$$eval('.bento__cell', els => els.map(e => {
  const r = e.getBoundingClientRect();
  return { t: e.querySelector('.fcard__title').textContent, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
}));
console.log(JSON.stringify(rows));
await b.close();