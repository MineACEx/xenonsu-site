import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });

await page.addInitScript(() => localStorage.setItem('xenonsu.theme', 'dark'));
await page.goto('http://localhost:4340/zh', { waitUntil: 'networkidle' });
await page.waitForTimeout(1600);

const info = await page.evaluate(() => ({
  canvases: document.querySelectorAll('canvas').length,
  children: [...document.querySelector('.stage').children].map(e => e.tagName + '|' + (e.className || '')),
}));
console.log('DOM ' + JSON.stringify(info));
console.log('ERR ' + JSON.stringify(errs.slice(0, 3)));

await page.evaluate(() => window.scrollTo(0, 900));
await page.waitForTimeout(7000);
await page.screenshot({ path: '.shots-v4/storm-900.png' });
await browser.close();