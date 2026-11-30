import { chromium } from 'playwright';
const B = 'http://127.0.0.1:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push(e.message.slice(0, 120)));

for (const lang of ['zh', 'en', 'ja']) {
  await page.goto(B + '/' + lang, { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(2200);
  const t = await page.evaluate(() => ({
    title: document.querySelector('.ann__title')?.textContent?.trim(),
    kicker: document.querySelector('.ann__kicker')?.textContent?.trim(),
    btn: document.querySelector('.ann__ok')?.textContent?.trim(),
  }));
  console.log(lang.toUpperCase() + ' ' + JSON.stringify(t));
  if (lang === 'zh') await page.screenshot({ path: '.shots-v4/ann-zh.png' });
}

// 暗色截图
await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.evaluate(() => { localStorage.clear(); document.documentElement.setAttribute('data-theme','dark'); });
await page.reload({ waitUntil: 'networkidle' });
await page.evaluate(() => document.documentElement.setAttribute('data-theme','dark'));
await page.waitForTimeout(2200);
const darkInfo = await page.evaluate(() => {
  const c = document.querySelector('.ann__card');
  return c ? { bg: getComputedStyle(c).backgroundColor, color: getComputedStyle(c).color } : null;
});
console.log('DARK ' + JSON.stringify(darkInfo));
await page.screenshot({ path: '.shots-v4/ann-zh-dark.png' });

console.log('ERRS ' + JSON.stringify(errs.slice(0, 3)));
await browser.close();