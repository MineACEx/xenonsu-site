import { chromium, devices } from 'playwright';
const B = 'http://127.0.0.1:4400';
const browser = await chromium.launch({ channel: 'chrome' });

// 移动端文档页：确认没有残留菜单
const m = await browser.newContext({ ...devices['iPhone 13'] });
const mp = await m.newPage();
await mp.goto(B + '/zh/docs/guide/installation', { waitUntil: 'networkidle' });
await mp.evaluate(() => localStorage.setItem('xenonsu.announcement.v1-0-0','1'));
await mp.reload({ waitUntil: 'networkidle' });
await mp.waitForTimeout(1800);
const doc = await mp.evaluate(() => {
  const side = document.querySelector('.doc__side');
  const acc = document.querySelector('.acc');
  const toc = document.querySelector('.doc__toc');
  const cols = getComputedStyle(document.querySelector('.doc')).gridTemplateColumns;
  return {
    side: side ? getComputedStyle(side).display : 'absent',
    acc: acc ? getComputedStyle(acc).display : 'absent',
    toc: toc ? getComputedStyle(toc).display : 'absent',
    cols,
  };
});
console.log('MOBILE-DOC ' + JSON.stringify(doc));
await mp.screenshot({ path: '.shots-v4/fix-doc.png' });
await m.close();

// 桌面：默认在外，滚动内收
const d = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const dp = await d.newPage();
await dp.goto(B + '/zh', { waitUntil: 'networkidle' });
await dp.evaluate(() => localStorage.setItem('xenonsu.announcement.v1-0-0','1'));
await dp.reload({ waitUntil: 'networkidle' });
await dp.waitForTimeout(2200);

const rest = await dp.evaluate(() => ({
  brand: Math.round(document.querySelector('.nav__brand').getBoundingClientRect().left),
  tools: Math.round(window.innerWidth - document.querySelector('.nav__tools').getBoundingClientRect().right),
}));
await dp.evaluate(() => window.scrollTo(0, 300));
await dp.waitForTimeout(800);
const stuck = await dp.evaluate(() => ({
  brand: Math.round(document.querySelector('.nav__brand').getBoundingClientRect().left),
  tools: Math.round(window.innerWidth - document.querySelector('.nav__tools').getBoundingClientRect().right),
}));
console.log('NAV rest=' + JSON.stringify(rest) + '  stuck=' + JSON.stringify(stuck));
await dp.screenshot({ path: '.shots-v4/fix-nav-rest.png' });
await dp.evaluate(() => window.scrollTo(0, 300));
await dp.waitForTimeout(700);
await dp.screenshot({ path: '.shots-v4/fix-nav-stuck.png' });
await browser.close();