// Turns dist/*.svg into PNGs at 2x (3024 x 512), and fails if the text leaves the safe area.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const dir = path.join(__dirname, 'dist'), b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1512, height: 256 }, deviceScaleFactor: 2 });
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.svg'))) {
    await p.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@500"><style>body{margin:0}svg{display:block}</style>${fs.readFileSync(path.join(dir, f), 'utf8')}`, { waitUntil: 'networkidle' });
    const [ok, box] = await p.evaluate(async () => { const l = await document.fonts.load('500 48px "Instrument Sans"'); await document.fonts.ready; const r = document.querySelector('text').getBoundingClientRect(); return [l.length > 0, [r.left, r.top, r.right, r.bottom].map(Math.round)]; });
    if (!ok) throw new Error('Instrument Sans did not load');
    console.log(f, 'text box', box.join(' '));
    if (box[2] > 960 || box[1] < 50 || box[3] > 236) throw new Error('Text is too long for the cover');
    await p.screenshot({ path: path.join(dir, f.replace('.svg', '.png')) });
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
