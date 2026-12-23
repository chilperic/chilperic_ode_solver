// PNG and .ico versions of the hand-written logo (chilperic.github.io/tools/logo.py writes the SVGs).
//   python3 -m http.server 8941 &   node tools/brand_raster.js && python3 tools/brand_ico.py
const { chromium } = require('playwright');
const B = 'http://localhost:8941/site/assets/brand/', F = 'fokolab-ink-icon', W = 'fokolab-ink';
const JOBS = [[F, 'icon-512', 512, 512], [F, 'icon-192', 192, 192], [F, 'fokolab-apple-touch', 180, 180], [F, 'apple-touch-icon', 180, 180], [F, 'fokolab-32', 32, 32], [F, 'favicon-32', 32, 32], [F, 'fokolab-16', 16, 16], [F, 'favicon-16', 16, 16], [F, '_48', 48, 48], [W, 'fokolab-social', 1200, 630], [W, 'social-card', 1200, 630]];
(async () => {
  const b = await chromium.launch();
  for (const [src, out, w, h] of JOBS) {
    const p = await b.newPage({ viewport: { width: w, height: h } }), paper = w > 48; await p.goto(B + src + '.svg');
    await p.goto('http://localhost:8941/about.html');
    await p.setContent(`<style>html,body{margin:0;height:100%;background:${paper ? '#fcfdfe' : 'transparent'}}img{display:block;position:absolute;inset:0;margin:auto;width:${paper ? 78 : 100}%;height:${paper ? 78 : 100}%;object-fit:contain}</style><img src="${B}${src}.svg">`);
    await p.waitForTimeout(150); await p.screenshot({ path: `site/assets/brand/${out}.png`, omitBackground: !paper }); await p.close();
  }
  await b.close();
})();
