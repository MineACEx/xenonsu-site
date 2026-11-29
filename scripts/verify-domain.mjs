import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
page.on('requestfailed', r => errs.push('FAILED ' + r.url().slice(0, 80)));

await page.goto('https://xenonsu.cn/', { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(2500);

const info = await page.evaluate(() => ({
  url: location.href,
  title: document.title,
  h1: document.querySelector('h1')?.textContent?.trim() ?? null,
  canvas: document.querySelectorAll('canvas').length,
  bootGone: !document.getElementById('boot'),
}));
console.log('HOME ' + JSON.stringify(info));
console.log('ERRS ' + JSON.stringify(errs.slice(0, 4)));
await page.screenshot({ path: '.shots-v4/domain-home.png' });

// 中文深链
await page.goto('https://xenonsu.cn/zh/docs/guide/installation', { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(1800);
console.log('DOCS ' + JSON.stringify(await page.evaluate(() => ({
  url: location.href,
  h1: document.querySelector('h1')?.textContent?.trim() ?? null,
}))));
await page.screenshot({ path: '.shots-v4/domain-docs.png' });

await browser.close();