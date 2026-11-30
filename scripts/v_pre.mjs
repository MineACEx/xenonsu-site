import { chromium, devices } from 'playwright';
const B = 'http://127.0.0.1:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const m = await browser.newContext({ ...devices['iPhone 13'] });
const mp = await m.newPage();
await mp.goto(B + '/zh/docs/guide/installation', { waitUntil: 'networkidle' });
await mp.evaluate(() => localStorage.setItem('xenonsu.announcement.v1-0-0','1'));
await mp.reload({ waitUntil: 'networkidle' });
await mp.waitForTimeout(1600);

const info = await mp.evaluate(() => {
  const pre = document.querySelector('.prose pre');
  const main = document.querySelector('.doc__main');
  const doc = document.querySelector('.doc');
  const vw = window.innerWidth;
  const r = pre.getBoundingClientRect();
  const mr = main.getBoundingClientRect();
  return {
    vw,
    preLeft: Math.round(r.left),
    preRight: Math.round(vw - r.right),
    preWidth: Math.round(r.width),
    preScrollW: pre.scrollWidth,
    mainLeft: Math.round(mr.left),
    mainWidth: Math.round(mr.width),
    docPadLeft: getComputedStyle(doc).paddingLeft,
    preMarginLeft: getComputedStyle(pre).marginLeft,
  };
});
console.log(JSON.stringify(info, null, 1));
await browser.close();