import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto('http://localhost:4400/zh/docs/community', { waitUntil: 'networkidle' });
await page.waitForTimeout(1400);

const info = await page.evaluate(() => {
  const cards = [...document.querySelectorAll('.prose .step-card')];
  const pills = [...document.querySelectorAll('.prose a.pill')];
  return {
    cardCount: cards.length,
    cards: cards.map(c => ({ h3: c.querySelector('h3')?.textContent?.trim(), pills: c.querySelectorAll('a.pill').length })),
    pills: pills.map(a => ({
      text: a.textContent.trim(),
      color: getComputedStyle(a).color,
      display: getComputedStyle(a).display,
    })),
  };
});
console.log(JSON.stringify(info, null, 1));
await page.screenshot({ path: '.shots-v4/v56-community.png' });
await browser.close();