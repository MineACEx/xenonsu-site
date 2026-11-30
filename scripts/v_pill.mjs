import { chromium } from 'playwright';
const B = 'http://127.0.0.1:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.setItem('xenonsu.announcement.v1-0-0','1'));

for (const slug of ['download', 'community', 'guide/installation']) {
  await page.goto(B + '/zh/docs/' + slug, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  const info = await page.evaluate(() => {
    const list = document.querySelector('.doc__nav');
    const pill = document.querySelector('.doc__pill');
    const on = document.querySelector('.doc__link.is-on');
    if (!list || !pill || !on) return { missing: true };
    const lr = list.getBoundingClientRect();
    const pr = pill.getBoundingClientRect();
    const or = on.getBoundingClientRect();
    return {
      activeText: on.textContent.trim(),
      listTop: Math.round(lr.top),
      pillTop: Math.round(pr.top),
      pillH: Math.round(pr.height),
      linkTop: Math.round(or.top),
      linkH: Math.round(or.height),
      offsetTop: on.offsetTop,
      offsetH: on.offsetHeight,
      drift: Math.round(pr.top - or.top),
    };
  });
  console.log(slug + ' -> ' + JSON.stringify(info));
}
await browser.close();