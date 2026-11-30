import { chromium } from 'playwright';
const B = 'http://127.0.0.1:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

for (const [label, url] of [['HOME','/zh'], ['DOCS','/zh/docs/guide/installation'], ['DOWNLOAD','/zh/download']]) {
  await page.goto(B + url, { waitUntil: 'networkidle' });
  await page.evaluate(() => { localStorage.setItem('xenonsu.announcement.v1-beta','1'); document.documentElement.setAttribute('data-theme','dark'); });
  await page.reload({ waitUntil: 'networkidle' });
  await page.evaluate(() => document.documentElement.setAttribute('data-theme','dark'));
  await page.waitForTimeout(2600);
  const r = await page.evaluate(() => {
    const cvs = [...document.querySelectorAll('canvas')];
    return cvs.map(c => ({
      id: c.id || '(none)',
      parent: c.parentElement?.className?.slice(0, 40) || '(none)',
      w: c.width, h: c.height,
    }));
  });
  console.log(label + ' canvases=' + JSON.stringify(r));
}
await browser.close();