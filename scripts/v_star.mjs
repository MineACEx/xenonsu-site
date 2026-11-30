import { chromium } from 'playwright';
const B = 'http://127.0.0.1:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push(e.message.slice(0, 120)));

// ── 弹窗：确认没有关闭按钮 ──
await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(2000);
console.log('DIALOG close=' + await page.evaluate(() => !!document.querySelector('.ann__close')) + ' ok=' + await page.evaluate(() => !!document.querySelector('.ann__ok')));

// 关掉弹窗
await page.locator('.ann__ok').click();
await page.waitForTimeout(500);

// ── 暗色 + 繁星 ──
await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
await page.waitForTimeout(2600);
const star = await page.evaluate(() => {
  const sf = document.querySelector('.starfield');
  const sky = document.querySelector('.stage__sky');
  const canvas = document.querySelector('#starfield canvas') || document.querySelector('.starfield canvas');
  return {
    host: !!sf,
    on: sf?.getAttribute('data-on'),
    skyH: sky ? getComputedStyle(sky).height : null,
    canvas: canvas ? { w: canvas.width, h: canvas.height } : null,
    display: sf ? getComputedStyle(sf).display : null,
  };
});
console.log('STAR top ' + JSON.stringify(star));
await page.screenshot({ path: '.shots-v4/star-top.png' });

// 滚到中间，看天空收缩
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.55));
await page.waitForTimeout(1400);
const star2 = await page.evaluate(() => {
  const sky = document.querySelector('.stage__sky');
  const rise = document.querySelector('.stage__rise');
  return { skyH: getComputedStyle(sky).height, riseH: getComputedStyle(rise).height };
});
console.log('STAR mid ' + JSON.stringify(star2));
await page.screenshot({ path: '.shots-v4/star-mid.png' });

// ── 雷电只在首页 ──
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(600);
const homeLightning = await page.evaluate(() => !!document.querySelector('[class*="lightning"], canvas[style*="z-index"]'));
await page.goto(B + '/zh/docs/guide/installation', { waitUntil: 'networkidle' });
await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
await page.waitForTimeout(1600);
await page.evaluate(() => window.scrollTo(0, 700));
await page.waitForTimeout(1600);
const docCanvas = await page.evaluate(() => document.querySelectorAll('canvas').length);
console.log('LIGHTNING home=' + homeLightning + ' docsCanvasCount=' + docCanvas);

console.log('ERRS ' + JSON.stringify(errs.slice(0, 4)));
await browser.close();