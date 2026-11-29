import { chromium } from 'playwright';
const B = 'http://localhost:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const out = [];

await page.goto(B + '/zh', { waitUntil: 'networkidle' });
await page.waitForTimeout(1800);

// 标题
const h1 = await page.locator('.hero__title').innerText();
out.push('TITLE       ' + JSON.stringify(h1));

// 卡片高光离场
await page.evaluate(() => window.scrollTo(0, 700));
await page.waitForTimeout(900);
const card = page.locator('.fcard').first();
await card.hover();
await page.waitForTimeout(500);
const glowOn = await card.evaluate(e => getComputedStyle(e).getPropertyValue('--glow').trim());
await page.mouse.move(1430, 10);
await page.waitForTimeout(600);
const glowOff = await card.evaluate(e => getComputedStyle(e).getPropertyValue('--glow').trim());
out.push('CARD GLOW   on=' + glowOn + ' afterLeave=' + (glowOff || '(cleared)'));

// 按钮按下
const cta = page.locator('.hero__cta');
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(600);
const before = await cta.evaluate(e => getComputedStyle(e).backgroundColor);
await page.mouse.move(300, 590);
await page.mouse.down();
await page.waitForTimeout(250);
const during = await cta.evaluate(e => ({ bg: getComputedStyle(e).backgroundColor, tf: getComputedStyle(e).transform }));
await page.mouse.up();
out.push('CTA         before=' + before + ' during=' + JSON.stringify(during));

await page.screenshot({ path: '.shots-v4/final-all-light.png' });

// 暗色雷电阈值
await page.locator('.nav__icon').click();
await page.waitForTimeout(900);
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(700);
const strikes = await page.evaluate(() => window.__strikeCount ?? 'n/a');
out.push('STORM       canvases=' + await page.evaluate(() => document.querySelectorAll('.stage canvas').length));
await page.screenshot({ path: '.shots-v4/final-all-dark.png' });

console.log(out.join('\n'));
await browser.close();