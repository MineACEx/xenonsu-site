import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push('PAGEERROR: ' + e.message.slice(0, 200)));
page.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE: ' + m.text().slice(0, 200)); });
page.on('requestfailed', r => errs.push('REQFAIL: ' + r.url().slice(0, 100)));

const resp = await page.goto('https://xenonsu.cn/', { waitUntil: 'networkidle', timeout: 35000 });
await page.waitForTimeout(3000);

const info = await page.evaluate(() => {
  const root = document.getElementById('root');
  const snap = document.querySelector('.seo-snapshot');
  return {
    url: location.href,
    rootChildren: root ? root.children.length : -1,
    rootHTML: root ? root.innerHTML.slice(0, 120) : 'no-root',
    snapExists: !!snap,
    snapOpacity: snap ? getComputedStyle(snap).opacity : null,
    bodyText: (document.body.innerText || '').trim().slice(0, 80),
  };
});
console.log('INFO ' + JSON.stringify(info, null, 1));
console.log('ERRS ' + JSON.stringify(errs.slice(0, 6), null, 1));
await browser.close();