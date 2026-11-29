import { chromium } from 'playwright';
const B = 'http://localhost:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const out = [];

// 按钮
await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.waitForTimeout(1600);
const cta = page.locator('.hero__cta');
out.push('CTA light=' + JSON.stringify(await cta.evaluate(e => {
  const c = getComputedStyle(e); return { color: c.color, bg: c.backgroundColor };
})));
await page.mouse.move(300, 600);
await page.mouse.down();
await page.waitForTimeout(150);
out.push('CTA press tf=' + await cta.evaluate(e => getComputedStyle(e).transform));
await page.mouse.up();

// 环境要求卡片
await page.evaluate(() => document.getElementById('requirements')?.scrollIntoView({ block: 'center' }));
await page.waitForTimeout(1000);
out.push('REQ=' + JSON.stringify(await page.evaluate(() => {
  const r = document.querySelector('.req');
  const cs = getComputedStyle(r);
  return { bg: cs.backgroundColor, h: Math.round(r.getBoundingClientRect().height), bf: cs.backdropFilter };
})));

// 文档翻页按钮
await page.goto(B + '/zh/docs/guide/what-is-xenonsu', { waitUntil: 'networkidle' });
await page.waitForTimeout(1400);
out.push('PAGER=' + JSON.stringify(await page.evaluate(() => {
  const a = document.querySelector('.doc__pagerlink');
  if (!a) return 'none';
  const cs = getComputedStyle(a);
  const r = a.getBoundingClientRect();
  return { bg: cs.backgroundColor, w: Math.round(r.width), h: Math.round(r.height) };
})));

// 页脚
out.push('FOOTER=' + await page.evaluate(() => getComputedStyle(document.querySelector('.foot')).backgroundColor));
out.push('NAV   =' + await page.evaluate(() => getComputedStyle(document.querySelector('.nav')).backgroundColor));

await page.screenshot({ path: '.shots-v4/v41-docs.png' });
await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.evaluate(() => document.getElementById('requirements')?.scrollIntoView({ block: 'center' }));
await page.waitForTimeout(900);
await page.screenshot({ path: '.shots-v4/v41-req.png' });

console.log(out.join('\n'));
await browser.close();