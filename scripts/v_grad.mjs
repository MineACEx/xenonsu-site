import { chromium } from 'playwright';
const B = 'http://127.0.0.1:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

const read = () => page.evaluate(() => {
  const spans = [...document.querySelectorAll('.hero__title .hero__word > span')];
  return spans.map(s => ({
    text: s.textContent,
    grad: s.getAttribute('data-grad'),
    bg: getComputedStyle(s).backgroundImage.slice(0, 70),
  }));
});

for (const lang of ['zh', 'en', 'ja']) {
  await page.goto(B + '/' + lang, { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.setItem('xenonsu.announcement.v1-0-0','1'));
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(2400);
  const s = await read();
  console.log(lang.toUpperCase() + ' ' + JSON.stringify(s.map(x => ({t: x.text, g: x.grad, grad: x.bg.includes('linear-gradient') }))));
  if (lang === 'zh') await page.screenshot({ path: '.shots-v4/grad-light.png' });
}

// 暗色
await page.locator('.nav__icon').first().click();
await page.waitForTimeout(2600);
const dark = await read();
console.log('DARK ' + JSON.stringify(dark.map(x => ({ t: x.text, bg: x.bg.slice(0, 60) }))));
await page.screenshot({ path: '.shots-v4/grad-dark.png' });

await browser.close();