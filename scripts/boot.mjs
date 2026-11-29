import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

// 完全阻断 JS，只让 HTML + CSS 落地，模拟最慢的首屏
await page.route('**/assets/*.js', route => route.abort());
await page.goto('http://localhost:4400/zh', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);

const st = await page.evaluate(() => {
  const b = document.getElementById('boot');
  if (!b) return 'removed';
  const cs = getComputedStyle(b);
  return { opacity: cs.opacity, bg: cs.backgroundImage.slice(0, 80), device: !!document.querySelector('.boot__device') };
});
console.log('BOOT ' + JSON.stringify(st));
await page.screenshot({ path: '.shots-v4/v58-boot-only.png' });
await browser.close();