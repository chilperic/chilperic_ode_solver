// Rasterise the Codyledon SVGs into the PNG sizes the pages use.
//   python3 -m http.server 8941 &   then   node tools/brand_raster.js
// The .ico is packed from the PNGs by tools/brand_ico.py.
const { chromium } = require('playwright');
const B = 'http://localhost:8941/site/assets/brand/';
const JOBS = [
  ['icon', 'codyledon-icon-512', 512, 512], ['icon', 'icon-512', 512, 512], ['icon', 'icon-192', 192, 192],
  ['icon', 'codyledon-apple-touch', 180, 180], ['icon', 'apple-touch-icon', 180, 180],
  ['icon', 'codyledon-32', 32, 32], ['icon', 'favicon-32', 32, 32], ['icon', 'codyledon-16', 16, 16], ['icon', 'favicon-16', 16, 16],
  ['icon', '_48', 48, 48], ['social', 'codyledon-social', 1200, 630], ['social', 'social-card', 1200, 630],
];
(async () => {
  const b = await chromium.launch();
  for (const [src, out, w, h] of JOBS) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto(B + '_codyledon-set.html');
    await p.setContent(`<style>html,body{margin:0}img{display:block}</style><img src="${B}codyledon-${src}.svg?${Date.now()}" width="${w}" height="${h}">`);
    await p.waitForTimeout(250);
    await p.screenshot({ path: `site/assets/brand/${out}.png`, omitBackground: true });
    await p.close();
  }
  await b.close();
})();
