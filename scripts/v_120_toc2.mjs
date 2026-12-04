import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errs = [];
p.on('pageerror', e => errs.push(e.message));
p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto('http://127.0.0.1:4400/zh/docs/guide/stealth', { waitUntil: 'networkidle' });
await p.waitForTimeout(800);
const ok = await p.$('.ann__ok'); if (ok) { await ok.click(); await p.waitForTimeout(400); }
const cells = await p.$$eval('.prose table tr:first-child > *', els => els.map(e => ({ t: e.textContent.trim(), w: Math.round(e.getBoundingClientRect().width), h: Math.round(e.getBoundingClientRect().height) })));
console.log('HEAD', JSON.stringify(cells));
await p.$eval('.prose table', e => e.scrollIntoView({ block: 'center' }));
await p.waitForTimeout(500);
await p.screenshot({ path: '.shots/v120-stealth2.png' });
console.log('ERRS', JSON.stringify(errs));
await b.close();