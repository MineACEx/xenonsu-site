import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto('http://localhost:4331/zh', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
await page.mouse.move(2, 2);
await page.waitForTimeout(600);

const read = () => page.evaluate(() => {
  const r = document.querySelector('.stage__rise');
  return r ? getComputedStyle(r).height : 'missing';
});

console.log('height@0    ' + await read());
await page.screenshot({ path: '.shots-v4/rise-0.png' });

await page.evaluate(() => window.scrollTo(0, 1200));
await page.waitForTimeout(1200);
console.log('height@1200 ' + await read());
await page.screenshot({ path: '.shots-v4/rise-1200.png' });

await page.evaluate(() => window.scrollTo(0, 2400));
await page.waitForTimeout(1200);
console.log('height@2400 ' + await read());
await page.screenshot({ path: '.shots-v4/rise-2400.png' });

await browser.close();