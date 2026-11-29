import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, ignoreHTTPSErrors: true });
const page = await ctx.newPage();
const chain = [];
page.on('response', r => {
  const u = r.url();
  if (u.includes('xenonsu.cn/')) chain.push(r.status() + ' ' + u.replace('https://xenonsu.cn', '').slice(0, 60));
});
try {
  const resp = await page.goto('https://xenonsu.cn/', { waitUntil: 'networkidle', timeout: 35000 });
  await page.waitForTimeout(2000);
  console.log('STATUS ' + (resp ? resp.status() : 'none'));
  console.log('FINAL  ' + page.url());
  console.log('TITLE  ' + await page.title());
  console.log('H1     ' + JSON.stringify(await page.evaluate(() => document.querySelector('h1')?.textContent?.trim() ?? null)));
  console.log('CANVAS ' + await page.evaluate(() => document.querySelectorAll('canvas').length));
} catch (e) { console.log('ERR ' + String(e.message).slice(0, 120)); }
console.log('CHAIN  ' + JSON.stringify(chain.slice(0, 6)));
await page.screenshot({ path: '.shots-v4/final.png' }).catch(() => {});
await browser.close();