import { chromium } from 'playwright';
const B = 'http://127.0.0.1:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.setItem('xenonsu.announcement.v1-0-0','1'));

for (const slug of ['download', 'community']) {
  await page.goto(B + '/zh/docs/' + slug, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1400);
  const info = await page.evaluate(() => {
    const toc = document.querySelector('.doc__toc');
    const ul = document.querySelector('.doc__toc ul');
    const lis = [...document.querySelectorAll('.doc__toc li')];
    const on = document.querySelector('.doc__toc li a.is-on');
    return {
      tocExists: !!toc,
      tocDisplay: toc ? getComputedStyle(toc).display : null,
      ulExists: !!ul,
      liCount: lis.length,
      activeText: on ? on.textContent.trim() : null,
      activeLeft: on ? Math.round(on.getBoundingClientRect().left) : null,
      ulLeft: ul ? Math.round(ul.getBoundingClientRect().left) : null,
      liPadLeft: lis[0] ? getComputedStyle(lis[0]).paddingLeft : null,
      html: toc ? toc.innerHTML.slice(0, 150) : null,
    };
  });
  console.log(slug + ' -> ' + JSON.stringify(info));
}
await page.screenshot({ path: '.shots-v4/toc-community.png' });
await browser.close();