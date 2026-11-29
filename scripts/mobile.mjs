import { chromium, devices } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ ...devices['iPhone 13'] });
const page = await ctx.newPage();
await page.goto('http://localhost:4400/zh', { waitUntil: 'networkidle' });
await page.waitForTimeout(2200);

const info = await page.evaluate(() => {
  const g = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), w: Math.round(r.width), h: Math.round(r.height) }; };
  const vw = window.innerWidth;
  return {
    vw,
    hero: g('.hero'),
    inner: g('.hero__inner'),
    device: g('.hero__device'),
    phone: g('.phone'),
    title: g('.hero__title'),
    scrollW: document.documentElement.scrollWidth,
  };
});
console.log(JSON.stringify(info, null, 1));
await page.screenshot({ path: '.shots-v4/mobile-home.png', fullPage: false });
await browser.close();