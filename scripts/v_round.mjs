import { chromium } from 'playwright';
const B = 'http://127.0.0.1:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push(e.message.slice(0,120)));

await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.setItem('xenonsu.announcement.v1-0-0','1'));
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(2600);

// ① 导航两端对齐 + 内缩
const nav = await page.evaluate(() => {
  const inner = document.querySelector('.nav__inner');
  const brand = document.querySelector('.nav__brand');
  const tools = document.querySelector('.nav__tools');
  const cs = getComputedStyle(inner);
  return {
    justify: cs.justifyContent,
    padLeft: cs.paddingLeft,
    brandLeft: Math.round(brand.getBoundingClientRect().left),
    toolsRight: Math.round(window.innerWidth - tools.getBoundingClientRect().right),
  };
});
console.log('NAV ' + JSON.stringify(nav));

// ② 呼吸灯
const dot = await page.evaluate(() => {
  const d = document.querySelector('.hero__dot');
  return d ? { anim: getComputedStyle(d).animationName, dur: getComputedStyle(d).animationDuration } : null;
});
console.log('DOT ' + JSON.stringify(dot));

// ③ 鼠标光打到标签与手机
await page.mouse.move(360, 300);
await page.waitForTimeout(700);
const lit = await page.evaluate(() => {
  const eb = document.querySelector('.hero__eyebrow');
  const ph = document.querySelector('.phone');
  return {
    eyebrowLitX: eb?.style.getPropertyValue('--lit-x') || '(none)',
    phoneLitX: ph?.style.getPropertyValue('--lit-x') || '(none)',
    cursorOn: getComputedStyle(document.documentElement).getPropertyValue('--cursor-on'),
  };
});
console.log('LIT ' + JSON.stringify(lit));

// ④ 繁星：滚动中天空与星场
await page.locator('.nav__icon').first().click();
await page.waitForTimeout(2600);
await page.evaluate(() => window.scrollTo(0, 400));
await page.waitForTimeout(900);
const sky = await page.evaluate(() => {
  const clip = document.querySelector('.stage__sky');
  const inner = clip?.firstElementChild;
  return {
    clipH: clip ? Math.round(clip.getBoundingClientRect().height) : null,
    starTf: inner ? getComputedStyle(inner).transform : null,
    canvasH: document.querySelector('.starfield canvas')?.height,
  };
});
console.log('SKY ' + JSON.stringify(sky));
await page.screenshot({ path: '.shots-v4/round-dark.png' });

// ⑤ 暗色 Logo 变量
const logo = await page.evaluate(() => {
  const stop = document.querySelector('#xenon-logo-g stop');
  return stop ? getComputedStyle(stop).stopColor : null;
});
console.log('LOGO ' + logo);

console.log('ERRS ' + JSON.stringify(errs.slice(0,3)));
await browser.close();