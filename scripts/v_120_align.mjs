import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://127.0.0.1:4400/zh/docs/guide/stealth', { waitUntil: 'networkidle' });
await p.waitForTimeout(700);
const ok = await p.$('.ann__ok'); if (ok) { await ok.click(); await p.waitForTimeout(400); }
const ref = await p.$eval('.doc__article h1, .prose h1, h1', e => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), w: Math.round(r.width) }; }).catch(() => null);
const t = await p.$eval('.prose table', e => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), w: Math.round(r.width) }; });
const para = await p.$eval('.prose p', e => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), w: Math.round(r.width) }; });
console.log('H1', JSON.stringify(ref), 'TABLE', JSON.stringify(t), 'P', JSON.stringify(para));
await b.close();