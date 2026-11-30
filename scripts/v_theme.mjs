import { chromium } from 'playwright';
const B = 'http://127.0.0.1:4400';
const browser = await chromium.launch({ channel: 'chrome' });

for (const scheme of ['dark', 'light']) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: scheme });
  const page = await ctx.newPage();
  // 完全清空存储，模拟首次访问
  await page.goto(B + '/zh', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear());
  // 用 CDP 记录第一个 data-theme 值出现的时间点
  await page.goto(B + '/zh', { waitUntil: 'commit' });
  const early = await page.evaluate(() => document.documentElement.dataset.theme);
  await page.waitForTimeout(1200);
  const late = await page.evaluate(() => document.documentElement.dataset.theme);
  const stored = await page.evaluate(() => localStorage.getItem('xenonsu.theme'));
  console.log('system=' + scheme + ' | 首帧=' + early + ' | 稳定后=' + late + ' | 存储=' + stored);
  await ctx.close();
}
await browser.close();