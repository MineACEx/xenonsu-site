import { chromium } from 'playwright';
const B = 'http://127.0.0.1:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push(e.message.slice(0, 100)));

await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.setItem('xenonsu.announcement.v1-beta','1'));
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(2600);

const snap = async () => page.evaluate(() => ({
  theme: document.documentElement.dataset.theme,
  canvases: [...document.querySelectorAll('canvas')].map(c => c.parentElement?.className?.slice(0,26)),
}));

console.log('LIGHT ' + JSON.stringify(await snap()));

// 真实点击主题按钮
await page.locator('.nav__icon').first().click();
await page.waitForTimeout(3000);
console.log('DARK  ' + JSON.stringify(await snap()));
await page.screenshot({ path: '.shots-v4/dark-stars.png' });

// 滚动看繁星被顶出
await page.evaluate(() => window.scrollTo(0, window.innerHeight * 0.6));
await page.waitForTimeout(1500);
const mid = await page.evaluate(() => {
  const sky = document.querySelector('.stage__sky');
  const rise = document.querySelector('.stage__rise');
  const sf = document.querySelector('.starfield');
  return {
    skyH: Math.round(sky.getBoundingClientRect().height),
    riseH: Math.round(rise.getBoundingClientRect().height),
    vh: window.innerHeight,
  };
});
console.log('MID   ' + JSON.stringify(mid));
await page.screenshot({ path: '.shots-v4/dark-stars-mid.png' });

console.log('ERRS ' + JSON.stringify(errs.slice(0,3)));
await browser.close();