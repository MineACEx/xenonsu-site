import { chromium } from 'playwright';

const b = await chromium.launch({ channel: 'chrome' });

for (const [name, w, h] of [['wide', 1440, 900], ['tab', 900, 1000], ['mob', 414, 896]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto('http://127.0.0.1:4400/zh', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1000);
  // dismiss the announcement so it does not cover the page
  const ok = await p.$('.ann__ok');
  if (ok) { await ok.click(); await p.waitForTimeout(500); }
  const el = await p.$('#features');
  await el.scrollIntoViewIfNeeded();
  await p.waitForTimeout(900);
  await el.screenshot({ path: `.shots/v120-features-${name}.png` });
  console.log(name, 'ok');
  await p.close();
}

// announcement shot
const p2 = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p2.goto('http://127.0.0.1:4400/zh', { waitUntil: 'networkidle' });
await p2.waitForTimeout(1200);
await p2.screenshot({ path: '.shots/v120-announce.png' });
await p2.close();
await b.close();