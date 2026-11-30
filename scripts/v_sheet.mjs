import { chromium, devices } from 'playwright';
const B = 'http://127.0.0.1:4400';
const browser = await chromium.launch({ channel: 'chrome' });

// ── 移动端菜单 ──
const m = await browser.newContext({ ...devices['iPhone 13'] });
const mp = await m.newPage();
await mp.goto(B + '/zh', { waitUntil: 'networkidle' });
await mp.evaluate(() => localStorage.setItem('xenonsu.announcement.v1-0-0','1'));
await mp.reload({ waitUntil: 'networkidle' });
await mp.waitForTimeout(2000);

await mp.locator('.nav__burger').click();
await mp.waitForTimeout(600);
const sheetInfo = await mp.evaluate(() => {
  const s = document.querySelector('.sheet');
  if (!s) return { exists: false };
  const r = s.getBoundingClientRect();
  return {
    exists: true,
    h: Math.round(r.height),
    vh: window.innerHeight,
    toggle: !!document.querySelector('.sheet__toggle'),
    subs: document.querySelectorAll('.sheet__subgroup a').length,
  };
});
console.log('SHEET ' + JSON.stringify(sheetInfo));
await mp.screenshot({ path: '.shots-v4/sheet.png' });

// 展开文档
await mp.locator('.sheet__toggle').click();
await mp.waitForTimeout(600);
const sub = await mp.evaluate(() => {
  const g = document.querySelector('.sheet__group');
  const body = document.querySelector('.sheet__sub');
  return { open: g?.classList.contains('is-open'), rows: body ? getComputedStyle(body).gridTemplateRows : null };
});
console.log('SUB ' + JSON.stringify(sub));
await mp.screenshot({ path: '.shots-v4/sheet-open.png' });

// tap highlight
const tap = await mp.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('-webkit-tap-highlight-color'));
console.log('TAP ' + tap);
await m.close();

// ── 桌面：吸顶时图标外移 ──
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
console.log('NAV rest=' + JSON.stringify(rest) + ' stuck=' + JSON.stringify(stuck));

await browser.close();