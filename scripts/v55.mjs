import { chromium } from 'playwright';
const B = 'http://localhost:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const out = [];

// 浮尘是否在浅色下运行
await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.waitForTimeout(2600);
out.push('DUST ' + JSON.stringify(await page.evaluate(() => {
  const c = document.querySelector('.daydust canvas');
  const d = document.querySelector('.daydust');
  return { canvas: !!c, display: d ? getComputedStyle(d).display : null };
})));

// 首页 CTA 悬停
const cta = page.locator('.hero__cta');
const box = await cta.boundingBox();
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
await page.waitForTimeout(260);
out.push('CTA hover ' + await cta.evaluate(e => getComputedStyle(e).transform));

// 社区页按钮
await page.goto(B + '/zh/docs/community', { waitUntil: 'networkidle' });
await page.waitForTimeout(1400);
out.push('COMMUNITY pills ' + JSON.stringify(await page.evaluate(() => {
  return [...document.querySelectorAll('.prose a.pill')].map(a => {
    const cs = getComputedStyle(a);
    return { text: a.textContent.trim(), color: cs.color, bg: cs.backgroundColor, tf: cs.transform };
  });
})));

await page.screenshot({ path: '.shots-v4/v55-community.png' });
console.log(out.join('\n'));
await browser.close();