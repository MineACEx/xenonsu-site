import { chromium } from 'playwright';
const B = 'http://127.0.0.1:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(2200);

const info = await page.evaluate(() => {
  const c = document.querySelector('.ann__card');
  const cs = getComputedStyle(c);
  return {
    radius: cs.borderRadius,
    cornerShape: cs.cornerShape,
    borderWidth: cs.borderWidth,
    borderColor: cs.borderColor,
    borderStyle: cs.borderStyle,
    outline: cs.outline,
    bg: cs.backgroundColor,
  };
});
console.log('CARD ' + JSON.stringify(info, null, 1));
await page.screenshot({ path: '.shots-v4/ann3-light.png' });

// 放大卡片边缘，看蓝框还在不在
const box = await page.locator('.ann__card').boundingBox();
await page.screenshot({ path: '.shots-v4/ann3-edge.png', clip: { x: box.x - 12, y: box.y - 12, width: box.width + 24, height: 90 } });

// 按钮动效
const btn = page.locator('.ann__ok');
const bb = await btn.boundingBox();
await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
await page.waitForTimeout(320);
const hoverTf = await btn.evaluate(e => getComputedStyle(e).transform);
console.log('BTN hover=' + hoverTf);

await browser.close();