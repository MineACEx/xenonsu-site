import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto('http://localhost:4400/zh/download', { waitUntil: 'networkidle' });
await page.waitForTimeout(2000);

const opts = await page.locator('.dl__opt').allInnerTexts();
console.log('OPTIONS ' + JSON.stringify(opts));

const hrefs = [];
const n = await page.locator('.dl__opt').count();
for (let i = 0; i < n; i++) {
  await page.locator('.dl__opt').nth(i).click();
  await page.waitForTimeout(250);
  hrefs.push(await page.locator('.dl__cta').getAttribute('href'));
}
console.log('HREFS');
hrefs.forEach((h, i) => console.log('  [' + i + '] ' + h));

// 验证 latest 地址真实可达（跟随重定向）
const r = await fetch(hrefs[0], { method: 'HEAD', redirect: 'follow' }).catch(e => ({ status: 'ERR ' + e.message }));
console.log('DIRECT HEAD ' + (r.status ?? r));
await browser.close();