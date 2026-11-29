// 用 Chromium 的证书校验路径，不用 ignoreHTTPSErrors
import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 } });
const page = await ctx.newPage();

const result = { nav: null, security: null, chain: [] };
try {
  const resp = await page.goto('https://xenonsu.cn/', { waitUntil: 'domcontentloaded', timeout: 30000 });
  result.nav = resp ? resp.status() : 'none';
  // 通过 CDP 拿真实安全状态
  const cdp = await ctx.newCDPSession(page);
  const sec = await cdp.send('Security.enable').then(async () => {
    const st = await cdp.send('Security.getSecurityState').catch(() => null);
    return st;
  }).catch(e => ({ err: String(e.message).slice(0, 80) }));
  result.security = sec;
} catch (e) {
  result.nav = 'ERR: ' + String(e.message).slice(0, 150);
}
console.log(JSON.stringify(result, null, 1));
await browser.close();