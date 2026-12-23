// Turns dist/*.svg into PNGs at 2x (3024 x 512).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const dir = path.join(__dirname, 'dist'), b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1512, height: 256 }, deviceScaleFactor: 2 });
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.svg'))) {
    await p.setContent(`<style>body{margin:0}svg{display:block}</style>${fs.readFileSync(path.join(dir, f), 'utf8')}`);
    await p.screenshot({ path: path.join(dir, f.replace('.svg', '.png')) });
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
