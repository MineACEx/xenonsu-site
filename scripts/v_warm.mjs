import { chromium } from 'playwright';
const B = 'http://127.0.0.1:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push(e.message.slice(0,100)));

await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.setItem('xenonsu.announcement.v1-0-0','1'));
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(2400);

// 亮色
const light = await page.evaluate(() => {
  const cta = document.querySelector('.hero__cta');
  const cs = getComputedStyle(cta);
  const after = getComputedStyle(cta, '::after');
  return { bg: cs.backgroundImage.slice(0,50), color: cs.color, shimmer: after.animationName + ' ' + after.animationDuration };
});
console.log('LIGHT cta ' + JSON.stringify(light));

// 暗色
await page.locator('.nav__icon').first().click();
await page.waitForTimeout(2400);
const dark = await page.evaluate(() => {
  const cta = document.querySelector('.hero__cta');
  const hero = document.querySelector('.phone__hero');
  const tab = document.querySelector('.phone__tab.is-on');
  const root = getComputedStyle(document.documentElement);
  return {
    accent: root.getPropertyValue('--accent').trim(),
    ctaBg: getComputedStyle(cta).backgroundImage.slice(0, 60),
    ctaColor: getComputedStyle(cta).color,
    heroBg: getComputedStyle(hero).backgroundImage.slice(0, 80),
    tabColor: tab ? getComputedStyle(tab).color : null,
  };
});
console.log('DARK ' + JSON.stringify(dark, null, 1));
await page.screenshot({ path: '.shots-v4/warm-dark.png' });

console.log('ERRS ' + JSON.stringify(errs.slice(0,3)));
await browser.close();