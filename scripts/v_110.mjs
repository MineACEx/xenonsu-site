import { chromium } from 'playwright';
const B = 'http://127.0.0.1:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push(e.message.slice(0, 100)));

// 公告
await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(2200);
const ann = await page.evaluate(() => {
  const c = document.querySelector('.ann__card');
  return c ? {
    title: c.querySelector('.ann__title')?.textContent?.trim(),
    h2s: [...c.querySelectorAll('.ann__body h2')].map(h => h.textContent.trim()),
    hasCode: !!c.querySelector('.ann__body code'),
  } : null;
});
console.log('ANN ' + JSON.stringify(ann));
await page.screenshot({ path: '.shots-v4/v110-ann.png' });

// 下载页
await page.locator('.ann__ok').click();
await page.waitForTimeout(500);
await page.goto(B + '/zh/download', { waitUntil: 'networkidle' });
await page.waitForTimeout(2500);
const dl = await page.evaluate(() => {
  const t = document.body.innerText;
  return {
    has110: t.includes('1.1.0'),
    tag: (t.match(/v1\.\d\.\d/) || [null])[0],
    size: (t.match(/\d+\.\d+ MB/) || [null])[0],
  };
});
console.log('DL ' + JSON.stringify(dl));
await page.screenshot({ path: '.shots-v4/v110-dl.png' });

console.log('ERRS ' + JSON.stringify(errs.slice(0,3)));
await browser.close();