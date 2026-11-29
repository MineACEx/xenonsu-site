import { chromium } from 'playwright';
const B = 'http://localhost:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const out = [];

await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.waitForTimeout(1800);

// 云朵在不在
out.push('CLOUDS ' + JSON.stringify(await page.evaluate(() => {
  const pair = document.querySelector('.clouds__pair');
  const one = document.querySelector('.clouds__one--left');
  if (!pair) return 'MISSING';
  const r = pair.getBoundingClientRect();
  return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height),
           color: one ? getComputedStyle(one).color : null };
})));

// 0% 时合拢
const t0 = await page.evaluate(() => getComputedStyle(document.querySelector('.clouds__one--left')).transform);

// 滚到 20%（分开中）
await page.evaluate(() => {
  const h = document.querySelector('.hero').getBoundingClientRect().height;
  window.scrollTo(0, h * 0.2);
});
await page.waitForTimeout(900);
const t20 = await page.evaluate(() => getComputedStyle(document.querySelector('.clouds__one--left')).transform);

// 滚到 45%（应已完全离开）
await page.evaluate(() => {
  const h = document.querySelector('.hero').getBoundingClientRect().height;
  window.scrollTo(0, h * 0.45);
});
await page.waitForTimeout(900);
const t45 = await page.evaluate(() => {
  const el = document.querySelector('.clouds__one--left');
  const pr = document.querySelector('.clouds__pair');
  return { tf: getComputedStyle(el).transform, pairOp: getComputedStyle(pr).opacity };
});

out.push('CLOUD t0  = ' + t0);
out.push('CLOUD t20 = ' + t20);
out.push('CLOUD t45 = ' + JSON.stringify(t45));

// 按钮按下（用元素中心坐标）
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(800);
const box = await page.locator('.hero__cta').boundingBox();
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
await page.mouse.down();
await page.waitForTimeout(160);
const pressed = await page.locator('.hero__cta').evaluate(e => getComputedStyle(e).transform);
await page.mouse.up();
out.push('CTA pressed = ' + pressed);

await page.screenshot({ path: '.shots-v4/v42-clouds.png' });
console.log(out.join('\n'));
await browser.close();