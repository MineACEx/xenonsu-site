import { chromium } from 'playwright';
const B = 'http://127.0.0.1:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.setItem('xenonsu.announcement.v1-beta','1'));
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(2400);

const count = async () => page.evaluate(() => ({
  theme: document.documentElement.dataset.theme,
  canvases: [...document.querySelectorAll('canvas')].map(c => c.parentElement?.className?.slice(0,26)),
}));

console.log('初始 ' + JSON.stringify(await count()));

// 用真实的主题按钮切换
const btn = page.locator('[aria-label*="深色"], [aria-label*="主题"], [aria-label*="theme"], .nav__theme').first();
if (await btn.count()) {
  await btn.click();
  await page.waitForTimeout(1800);
  console.log('点击后 ' + JSON.stringify(await count()));
} else {
  console.log('未找到主题按钮，尝试按三次循环');
}

await page.screenshot({ path: '.shots-v4/theme-check.png' });
await browser.close();