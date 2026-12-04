import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errs = [];
p.on('pageerror', e => errs.push(e.message));
p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });

await p.goto('http://127.0.0.1:4400/zh/docs/guide/stealth', { waitUntil: 'networkidle' });
await p.waitForTimeout(900);
const ok1 = await p.$('.ann__ok'); if (ok1) { await ok1.click(); await p.waitForTimeout(400); }

const toc = await p.$$eval('.doc__toc a, aside a', els => els.map(e => ({ t: e.textContent.replace('#','').trim(), left: Math.round(e.getBoundingClientRect().left), top: Math.round(e.getBoundingClientRect().top) })));
console.log('TOC', JSON.stringify(toc));

const table = await p.$('.prose table');
if (table) {
  const box = await table.boundingBox();
  console.log('TABLE', JSON.stringify(box));
}
console.log('ERRS', JSON.stringify(errs));
await p.screenshot({ path: '.shots/v120-stealth.png', fullPage: false });
await b.close();