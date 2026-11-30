import { chromium } from 'playwright';
const B = 'http://127.0.0.1:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push('ERR ' + e.message.slice(0, 120)));

// ── 1. 公告弹窗 ──
await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.waitForTimeout(2600);

const dialog = await page.evaluate(() => {
  const d = document.querySelector('.ann__card');
  const scrim = document.querySelector('.ann__scrim');
  if (!d) return { present: false };
  return {
    present: true,
    title: d.querySelector('.ann__title')?.textContent?.trim(),
    hasH2: !!d.querySelector('.ann__body h2'),
    hasTable: !!d.querySelector('.ann__body table'),
    hasCode: !!d.querySelector('.ann__body code'),
    blur: scrim ? getComputedStyle(scrim).backdropFilter : null,
    cardBg: getComputedStyle(d).backgroundColor,
  };
});
console.log('DIALOG ' + JSON.stringify(dialog));
await page.screenshot({ path: '.shots-v4/ann-light.png' });

// ── 2. 关闭动画 ──
await page.locator('.ann__ok').click();
await page.waitForTimeout(120);
const leaving = await page.evaluate(() => !!document.querySelector('.ann.is-leaving'));
await page.waitForTimeout(400);
const gone = await page.evaluate(() => !document.querySelector('.ann'));
console.log('CLOSE leaving=' + leaving + ' gone=' + gone);

// ── 3. 侧边栏指示器 ──
await page.goto(B + '/zh/docs/guide/installation', { waitUntil: 'networkidle' });
await page.waitForTimeout(1600);
const pill1 = await page.evaluate(() => {
  const p = document.querySelector('.doc__pill');
  if (!p) return null;
  const r = p.getBoundingClientRect();
  return { y: Math.round(r.y), h: Math.round(r.height), ready: p.classList.contains('is-ready') };
});
await page.goto(B + '/zh/docs/guide/modules', { waitUntil: 'networkidle' });
await page.waitForTimeout(1600);
const pill2 = await page.evaluate(() => {
  const p = document.querySelector('.doc__pill');
  const r = p.getBoundingClientRect();
  return { y: Math.round(r.y), h: Math.round(r.height) };
});
console.log('PILL ' + JSON.stringify({ first: pill1, second: pill2, moved: pill1 && pill2 && pill1.y !== pill2.y }));
await page.screenshot({ path: '.shots-v4/ann-docs.png' });

// ── 4. 暗色 ──
await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
await page.waitForTimeout(400);
await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
await page.waitForTimeout(500);
// 清除已读，让弹窗重现
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle' });
await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
await page.waitForTimeout(2200);
const dark = await page.evaluate(() => {
  const d = document.querySelector('.ann__card');
  const s = document.querySelector('.ann__scrim');
  return d ? { bg: getComputedStyle(d).backgroundColor, scrimBg: getComputedStyle(s).backgroundColor } : null;
});
console.log('DARK ' + JSON.stringify(dark));
await page.screenshot({ path: '.shots-v4/ann-dark.png' });

console.log('ERRS ' + JSON.stringify(errs.slice(0, 4)));
await browser.close();