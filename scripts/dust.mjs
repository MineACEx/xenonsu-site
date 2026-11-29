import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });

await page.goto('http://localhost:4400/zh', { waitUntil: 'networkidle' });
await page.waitForTimeout(3000);

const info = await page.evaluate(() => {
  const c = document.querySelector('#daydust canvas') || document.querySelector('.daydust canvas');
  return {
    hostExists: !!document.querySelector('.daydust'),
    canvasExists: !!c,
    w: c ? c.width : 0,
    h: c ? c.height : 0,
  };
});
console.log('DUST ' + JSON.stringify(info));
console.log('ERR ' + JSON.stringify(errs.slice(0, 4)));

await page.screenshot({ path: '.shots-v4/dust-light.png' });
await browser.close();