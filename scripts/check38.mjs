import { chromium } from 'playwright';
const B = 'http://localhost:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const out = [];

await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.waitForTimeout(1600);

out.push('HERO legacy = ' + await page.evaluate(() => {
  const a = document.querySelector('.hero__legacy');
  return a ? a.textContent.trim() + ' -> ' + a.getAttribute('href') : 'MISSING';
}));

// 卡片透明度一致性
await page.evaluate(() => window.scrollTo(0, 700));
await page.waitForTimeout(900);
out.push('CARD fills = ' + JSON.stringify(await page.evaluate(() => {
  const pick = s => { const e = document.querySelector(s); return e ? getComputedStyle(e).backgroundColor : null; };
  return { fcard: pick('.fcard'), spec: pick('.spec'), step: pick('.step'), req: pick('.req') };
})));

// 导航分界线
await page.evaluate(() => window.scrollTo(0, 900));
await page.waitForTimeout(700);
out.push('NAV border = ' + await page.evaluate(() => getComputedStyle(document.querySelector('.nav')).borderBottomColor));

// 按钮按下
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(700);
const cta = page.locator('.hero__cta');
const before = await cta.evaluate(e => getComputedStyle(e).backgroundColor);
await page.mouse.move(300, 590);
await page.mouse.down();
await page.waitForTimeout(260);
const during = await cta.evaluate(e => ({ bg: getComputedStyle(e).backgroundColor, tf: getComputedStyle(e).transform }));
await page.mouse.up();
out.push('CTA before=' + before + ' during=' + JSON.stringify(during));

// 社区链接
await page.goto(B + '/zh/docs/community', { waitUntil: 'networkidle' }).catch(() => {});
await page.waitForTimeout(1200);
out.push('COMMUNITY url=' + page.url());

console.log(out.join('\n'));
await browser.close();