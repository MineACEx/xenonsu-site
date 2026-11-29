import { chromium } from 'playwright';
const B = 'http://localhost:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const out = [];

await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.waitForTimeout(1800);
const cta = page.locator('.hero__cta');

const light = await cta.evaluate(e => { const c = getComputedStyle(e); return { bg: c.backgroundColor, color: c.color }; });
out.push('LIGHT ' + JSON.stringify(light));

// 用元素中心按下
const box = await cta.boundingBox();
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
await page.mouse.down();
await page.waitForTimeout(200);
const mid = await cta.evaluate(e => { const c = getComputedStyle(e); return { bg: c.backgroundColor, color: c.color, tf: c.transform }; });
out.push('PRESS ' + JSON.stringify(mid));
await page.mouse.up();
await page.waitForTimeout(400);
const after = await cta.evaluate(e => getComputedStyle(e).transform);
out.push('RELEASE tf = ' + after);

// 深色
await page.locator('.nav__icon').click();
await page.waitForTimeout(900);
const dark = await cta.evaluate(e => { const c = getComputedStyle(e); return { bg: c.backgroundColor, color: c.color }; });
out.push('DARK  ' + JSON.stringify(dark));

console.log(out.join('\n'));
await browser.close();