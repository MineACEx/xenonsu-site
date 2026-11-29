import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto('http://localhost:4330/zh', { waitUntil: 'networkidle' });
await page.waitForTimeout(1400);
await page.mouse.move(2, 2);
await page.waitForTimeout(600);

const variants = [
  ['00-all',        []],
  ['01-no-wash',    ['.stage__wash--top', '.stage__wash--bottom']],
  ['02-no-grain',   ['.stage__grain']],
  ['03-base-only',  ['.stage__wash--top', '.stage__wash--bottom', '.stage__grain', '.stage__cursor']],
];
for (const [name, hide] of variants) {
  await page.evaluate((h) => {
    document.querySelectorAll('.stage *').forEach(e => e.style.visibility = '');
    h.forEach(s => { const el = document.querySelector(s); if (el) el.style.visibility = 'hidden'; });
  }, hide);
  await page.waitForTimeout(350);
  await page.screenshot({ path: '.shots-v4/iso-' + name + '.png', clip: { x: 500, y: 120, width: 520, height: 420 } });
}
await browser.close();
console.log('ok');