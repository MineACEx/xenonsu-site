import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome' });
// 关键：不忽略证书错误，模拟真实用户
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push('PAGEERROR: ' + e.message.slice(0, 150)));
page.on('requestfailed', r => errs.push('FAIL: ' + r.url().slice(0, 90) + ' :: ' + (r.failure()?.errorText ?? '')));

try {
  const resp = await page.goto('https://xenonsu.cn/', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(3500);
  console.log('STATUS ' + (resp ? resp.status() : 'none'));
  console.log('URL    ' + page.url());
  console.log('H1     ' + JSON.stringify(await page.evaluate(() => document.querySelector('h1')?.textContent?.trim() ?? null)));
  console.log('ROOT   ' + await page.evaluate(() => document.getElementById('root')?.children.length ?? -1));
} catch (e) {
  console.log('NAV_ERR ' + String(e.message).slice(0, 200));
}
console.log('ERRS ' + JSON.stringify(errs.slice(0, 8), null, 1));
await browser.close();