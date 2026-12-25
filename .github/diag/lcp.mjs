// 진단용(임시): 점검 컴퓨터와 같은 조건에서 공개 홈페이지의 LCP 요소와 시각을 적어요. 읽기만 해요.
import puppeteer from 'puppeteer';
const URLS = (process.argv[2] || 'https://hyunjeongshin83.github.io/medit-homepage/').split(',');
const b = await puppeteer.launch({ args: ['--no-sandbox'] });
for (const URL of URLS) for (let run = 1; run <= 3; run++) {
  const ctx = await b.createBrowserContext();
  const p = await ctx.newPage();
  await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
  const c = await p.createCDPSession();
  await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await c.send('Network.enable');
  await c.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
  await p.evaluateOnNewDocument(() => {
    window.__l = [];
    new PerformanceObserver(l => { for (const e of l.getEntries()) window.__l.push([Math.round(e.startTime), e.element ? e.element.tagName + '.' + String(e.element.className).slice(0, 30) : '?', e.size, (e.url || '').split('/').pop()]); }).observe({ type: 'largest-contentful-paint', buffered: true });
    window.__fcp = null; window.__tbt = 0;
    new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') window.__fcp = e.startTime; }).observe({ type: 'paint', buffered: true });
    new PerformanceObserver(l => { for (const e of l.getEntries()) if (window.__fcp != null && e.startTime >= window.__fcp) window.__tbt += Math.max(0, e.duration - 50); }).observe({ type: 'longtask', buffered: true });
    window.__f = [];
    document.fonts && document.fonts.addEventListener('loadingdone', e => window.__f.push(Math.round(performance.now())));
  });
  await p.goto(URL + '?diag=' + run, { waitUntil: 'load', timeout: 120000 });
  await new Promise(r => setTimeout(r, 5000));
  const r = await p.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    return {
      fcp: Math.round((performance.getEntriesByName('first-contentful-paint')[0] || {}).startTime || 0),
      dcl: Math.round(nav.domContentLoadedEventEnd), load: Math.round(nav.loadEventEnd),
      tbt: Math.round(window.__tbt), lcp: window.__l, fonts: window.__f.slice(0, 8),
      res: performance.getEntriesByType('resource').filter(x => /\.(css|js)(\?|$)/.test(x.name)).map(x => Math.round(x.startTime) + '-' + Math.round(x.responseEnd) + ' ' + x.name.split('/').pop())
    };
  });
  console.log('RUN', URL.split('/').slice(-2).join('/'), run, 'LCP', (r.lcp[r.lcp.length-1]||[])[0], (r.lcp[r.lcp.length-1]||[])[1], 'TBT', r.tbt, JSON.stringify(r.lcp));
  await ctx.close();
}
await b.close();
