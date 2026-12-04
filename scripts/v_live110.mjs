import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push(e.message.slice(0,90)));

await page.goto('https://xenonsu.cn/zh/download', { waitUntil: 'networkidle', timeout: 40000 });
await page.evaluate(() => localStorage.setItem('xenonsu.announcement.v1-1-0','1'));
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(3500);

const info = await page.evaluate(() => {
  const t = document.body.innerText;
  const link = document.querySelector('a[href*="releases"]');
  return {
    tag: (t.match(/v\d+\.\d+\.\d+/) || [null])[0],
    size: (t.match(/\d+\.\d+ MB/) || [null])[0],
    has110: t.includes('1.1.0'),
    href: link ? link.getAttribute('href').slice(0, 70) : null,
  };
});
console.log('LIVE ' + JSON.stringify(info));
console.log('ERRS ' + JSON.stringify(errs.slice(0,3)));
await page.screenshot({ path: '.shots-v4/live-dl.png' });
await browser.close();