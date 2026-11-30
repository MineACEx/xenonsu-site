import { chromium } from 'playwright';
const B = 'http://127.0.0.1:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.evaluate(() => { localStorage.setItem('xenonsu.announcement.v1-beta','1'); document.documentElement.setAttribute('data-theme','dark'); });
await page.reload({ waitUntil: 'networkidle' });
await page.evaluate(() => document.documentElement.setAttribute('data-theme','dark'));
await page.waitForTimeout(3000);

const home = await page.evaluate(() => {
  const c = [...document.querySelectorAll('canvas')];
  return c.map(x => x.parentElement?.className?.slice(0,30));
});
console.log('HOME dark canvases: ' + JSON.stringify(home));
await page.screenshot({ path: '.shots-v4/final-dark-top.png' });

// 滚到 40%，看天空与潮水交界
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.4));
await page.waitForTimeout(1600);
const mid = await page.evaluate(() => {
  const sky = document.querySelector('.stage__sky');
  const rise = document.querySelector('.stage__rise');
  return { skyH: Math.round(parseFloat(getComputedStyle(sky).height)), riseH: Math.round(parseFloat(getComputedStyle(rise).height)) };
});
console.log('MID ' + JSON.stringify(mid));
await page.screenshot({ path: '.shots-v4/final-dark-mid.png' });

await browser.close();