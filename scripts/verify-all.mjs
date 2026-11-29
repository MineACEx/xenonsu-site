import { chromium } from 'playwright';
const B = 'http://localhost:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const out = [];

await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.waitForTimeout(1600);

// 导航选中：无背景
out.push('NAV active bg = ' + await page.evaluate(() => {
  const a = document.querySelector('.nav__links a.is-on') || document.querySelector('.nav__links a');
  const cs = getComputedStyle(a);
  return cs.backgroundColor + ' weight=' + cs.fontWeight;
}));

// 语言栏：无背景无框
out.push('LANG bar bg = ' + await page.evaluate(() => {
  const bar = document.querySelector('.nav__lang');
  const on = document.querySelector('.nav__langbtn.is-on');
  return 'bar=' + getComputedStyle(bar).backgroundColor + ' on=' + getComputedStyle(on).backgroundColor + ' weight=' + getComputedStyle(on).fontWeight + ' shadow=' + getComputedStyle(on).boxShadow;
}));

// 顶部 nav 分界线
const topBorder = await page.evaluate(() => getComputedStyle(document.querySelector('.nav')).borderBottomColor);
await page.evaluate(() => window.scrollTo(0, 600));
await page.waitForTimeout(700);
const scrolledBorder = await page.evaluate(() => getComputedStyle(document.querySelector('.nav')).borderBottomColor);
out.push('NAV border top=' + topBorder + ' scrolled=' + scrolledBorder);

// 环境要求卡片
await page.evaluate(() => document.getElementById('requirements')?.scrollIntoView());
await page.waitForTimeout(900);
out.push('REQ bg = ' + await page.evaluate(() => {
  const r = document.querySelector('.req');
  return r ? getComputedStyle(r).backgroundColor : 'missing';
}));

// 镜像地址
await page.goto(B + '/zh/download', { waitUntil: 'networkidle' });
await page.waitForTimeout(1800);
const direct = await page.locator('.dl__cta').getAttribute('href');
await page.locator('.dl__opt').nth(1).click();
await page.waitForTimeout(300);
const mirrored = await page.locator('.dl__cta').getAttribute('href');
out.push('DL direct   = ' + direct);
out.push('DL mirrored = ' + mirrored);

console.log(out.join('\n'));
await browser.close();