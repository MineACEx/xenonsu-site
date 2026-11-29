import { chromium } from 'playwright';
const B = 'http://localhost:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const out = [];

await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.waitForTimeout(1600);

// 按钮：过渡与颜色（亮色）
const cta = page.locator('.hero__cta');
out.push('CTA light = ' + JSON.stringify(await cta.evaluate(e => {
  const cs = getComputedStyle(e);
  return { color: cs.color, bg: cs.backgroundColor, transition: cs.transitionProperty + ' / ' + cs.transitionDuration };
})));

// 按下时位移
await page.mouse.move(300, 600);
await page.mouse.down();
await page.waitForTimeout(120);
const pressed = await cta.evaluate(e => getComputedStyle(e).transform);
await page.mouse.up();
out.push('CTA pressed transform = ' + pressed);

// 暗色
await page.locator('.nav__icon').click();
await page.waitForTimeout(900);
out.push('CTA dark  = ' + JSON.stringify(await cta.evaluate(e => {
  const cs = getComputedStyle(e);
  return { color: cs.color, bg: cs.backgroundColor };
})));

// 社区页
await page.goto(B + '/zh/docs/community', { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
out.push('COMMUNITY cards = ' + await page.locator('.prose .step-card').count());
out.push('COMMUNITY links = ' + JSON.stringify(await page.locator('.prose .step-card a').evaluateAll(
  as => as.map(a => a.textContent.trim() + ' -> ' + a.getAttribute('href'))
)));

// 页脚社区
await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.waitForTimeout(900);
out.push('FOOTER community = ' + await page.evaluate(() => {
  const a = [...document.querySelectorAll('.foot__col a')].find(x => x.textContent.includes('社区'));
  return a ? a.getAttribute('href') : 'missing';
}));

console.log(out.join('\n'));
await browser.close();