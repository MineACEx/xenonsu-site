import { chromium, devices } from 'playwright';
const B = 'http://127.0.0.1:4400';
const browser = await chromium.launch({ channel: 'chrome' });
const m = await browser.newContext({ ...devices['iPhone 13'] });
const mp = await m.newPage();
await mp.goto(B + '/zh/docs/guide/installation', { waitUntil: 'networkidle' });
await mp.evaluate(() => localStorage.setItem('xenonsu.announcement.v1-0-0','1'));
await mp.reload({ waitUntil: 'networkidle' });
await mp.waitForTimeout(1600);

const cdp = await mp.context().newCDPSession(mp);
await cdp.send('DOM.enable');
await cdp.send('CSS.enable');
const { root } = await cdp.send('DOM.getDocument');
const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '.prose pre' });
const { matchedCSSRules } = await cdp.send('CSS.getMatchedStylesForNode', { nodeId });

const margin = [];
for (const m of matchedCSSRules) {
  for (const p of m.rule.style.cssProperties || []) {
    if (p.name.startsWith('margin')) {
      margin.push(m.rule.selectorList.text + ' -> ' + p.name + ': ' + p.value);
    }
  }
}
console.log(JSON.stringify(margin, null, 1));
await browser.close();