import { chromium, devices } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome' });

// 移动端居中
const m = await browser.newContext({ ...devices['iPhone 13'] });
const mp = await m.newPage();
await mp.goto('http://localhost:4400/zh', { waitUntil: 'networkidle' });
await mp.waitForTimeout(2000);
const mob = await mp.evaluate(() => {
  const vw = window.innerWidth;
  const pick = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), w: Math.round(r.width), center: Math.round(r.x + r.width / 2) }; };
  return { vw, half: Math.round(vw / 2), inner: pick('.hero__inner'), device: pick('.hero__device'), phone: pick('.phone'), title: pick('.hero__title') };
});
console.log('MOBILE ' + JSON.stringify(mob, null, 1));
await mp.screenshot({ path: '.shots-v4/v58-mobile.png' });
await m.close();

// 骨架屏：拦截 JS 模拟慢速首屏
const d = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const dp = await d.newPage();
await dp.route('**/assets/*.js', async route => {
  await new Promise(r => setTimeout(r, 3000));
  route.continue();
});
await dp.goto('http://localhost:4400/zh', { waitUntil: 'domcontentloaded' });
await dp.waitForTimeout(700);
console.log('BOOT visible = ' + await dp.evaluate(() => {
  const b = document.getElementById('boot');
  return b ? getComputedStyle(b).opacity + ' done=' + b.dataset.done : 'removed';
}));
await dp.screenshot({ path: '.shots-v4/v58-boot.png' });
await d.close();

await browser.close();