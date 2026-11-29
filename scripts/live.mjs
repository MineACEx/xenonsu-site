import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 120)); });
page.on('requestfailed', r => errs.push('FAILED ' + r.url().slice(0, 90)));

await page.goto('https://mineacex.github.io/xenonsu-site/', { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(3000);

const info = await page.evaluate(() => ({
  url: location.href,
  title: document.title,
  h1: document.querySelector('h1')?.textContent?.trim() ?? null,
  heroText: document.querySelector('.hero__lead')?.textContent?.slice(0, 60) ?? null,
  bodyBg: getComputedStyle(document.body).backgroundColor,
  canvasCount: document.querySelectorAll('canvas').length,
}));
console.log('LIVE ' + JSON.stringify(info, null, 1));
console.log('ERRS ' + JSON.stringify(errs.slice(0, 5)));
await page.screenshot({ path: '.shots-v4/live-home.png' });

// 中文页
await page.goto('https://mineacex.github.io/xenonsu-site/zh', { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(2000);
console.log('ZH h1 = ' + JSON.stringify(await page.evaluate(() => document.querySelector('h1')?.textContent?.trim() ?? null)));
await page.screenshot({ path: '.shots-v4/live-zh.png' });

await browser.close();