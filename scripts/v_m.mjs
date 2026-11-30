import { chromium, devices } from 'playwright';
const B = 'http://127.0.0.1:4400';
const browser = await chromium.launch({ channel: 'chrome' });

// ── 移动端 ──
const m = await browser.newContext({ ...devices['iPhone 13'] });
const mp = await m.newPage();
await mp.goto(B + '/zh/docs/guide/installation', { waitUntil: 'networkidle' });
await mp.evaluate(() => localStorage.setItem('xenonsu.announcement.v1-0-0','1'));
await mp.reload({ waitUntil: 'networkidle' });
await mp.waitForTimeout(1800);

const acc = await mp.evaluate(() => {
  const a = document.querySelector('.acc');
  const side = document.querySelector('.doc__side');
  const groups = [...document.querySelectorAll('.acc__group')];
  return {
    accVisible: a ? getComputedStyle(a).display : null,
    sideVisible: side ? getComputedStyle(side).display : null,
    groupCount: groups.length,
    openCount: groups.filter(g => g.classList.contains('is-open')).length,
    gridCols: getComputedStyle(document.querySelector('.doc')).gridTemplateColumns,
  };
});
console.log('ACC ' + JSON.stringify(acc));
await mp.screenshot({ path: '.shots-v4/m-docs.png' });

// 点击第二组展开
const heads = mp.locator('.acc__head');
if (await heads.count() > 1) {
  await heads.nth(1).click();
  await mp.waitForTimeout(500);
  const after = await mp.evaluate(() => ({
    open: [...document.querySelectorAll('.acc__group')].map(g => g.classList.contains('is-open')),
    headBg: getComputedStyle(document.querySelector('.acc__group.is-open .acc__head')).backdropFilter,
  }));
  console.log('ACC-TOGGLE ' + JSON.stringify(after));
  await mp.screenshot({ path: '.shots-v4/m-docs-open.png' });
}
await m.close();

// ── 桌面：主题遮罩 + 导航展开 ──
const d = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const dp = await d.newPage();
await dp.goto(B + '/zh', { waitUntil: 'networkidle' });
await dp.evaluate(() => localStorage.setItem('xenonsu.announcement.v1-0-0','1'));
await dp.reload({ waitUntil: 'networkidle' });
await dp.waitForTimeout(2200);

const before = await dp.evaluate(() => Math.round(document.querySelector('.nav__inner').getBoundingClientRect().width));
await dp.evaluate(() => window.scrollTo(0, 300));
await dp.waitForTimeout(700);
const after2 = await dp.evaluate(() => Math.round(document.querySelector('.nav__inner').getBoundingClientRect().width));
console.log('NAV-WIDTH rest=' + before + ' scrolled=' + after2);

// 主题切换遮罩
await dp.evaluate(() => window.scrollTo(0,0));
await dp.waitForTimeout(500);
await dp.locator('.nav__icon').first().click();
await dp.waitForTimeout(120);
const veil = await dp.evaluate(() => {
  const v = document.getElementById('theme-veil');
  return v ? { exists: true, on: v.classList.contains('is-on'), bf: getComputedStyle(v).backdropFilter } : { exists: false };
});
console.log('VEIL ' + JSON.stringify(veil));
await dp.screenshot({ path: '.shots-v4/veil.png' });

// 卡片透明度
await dp.waitForTimeout(1200);
const card = await dp.evaluate(() => {
  const c = document.querySelector('.fcard');
  return c ? { bg: getComputedStyle(c).backgroundColor, bf: getComputedStyle(c).backdropFilter } : null;
});
console.log('CARD ' + JSON.stringify(card));

await browser.close();