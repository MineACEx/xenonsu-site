import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto('http://localhost:4400/zh/docs/community', { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
const html = await page.evaluate(() => {
  const card = document.querySelector('.prose .step-card');
  return card ? card.outerHTML : (document.querySelector('.prose')?.innerHTML.slice(0, 1500) ?? 'none');
});
console.log(html);
await browser.close();