import { chromium } from 'playwright';
const B = 'http://localhost:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.waitForTimeout(2000);
await page.mouse.move(2, 2);
await page.waitForTimeout(500);
await page.screenshot({ path: '.shots-v4/v43-hero.png' });

// 卡片可见度
await page.evaluate(() => document.getElementById('requirements')?.scrollIntoView({ block: 'center' }));
await page.waitForTimeout(1000);
const req = await page.evaluate(() => {
  const r = document.querySelector('.req');
  const cs = getComputedStyle(r);
  return { bg: cs.backgroundColor, bf: cs.backdropFilter, h: Math.round(r.getBoundingClientRect().height) };
});
console.log('REQ ' + JSON.stringify(req));
await page.screenshot({ path: '.shots-v4/v43-req.png' });

// 特性卡片
await page.evaluate(() => window.scrollTo(0, 800));
await page.waitForTimeout(900);
console.log('FCARD ' + await page.evaluate(() => getComputedStyle(document.querySelector('.fcard')).backgroundColor));
await page.screenshot({ path: '.shots-v4/v43-cards.png' });

await browser.close();