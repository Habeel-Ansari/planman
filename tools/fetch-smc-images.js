// Downloads Supermicro's official product photos (front, angled, top, front panel, rear) for the Gold Series
// models listed in data/products.js, for the photo gallery on product pages.
// Only fetches from www.supermicro.com/files_SYS/images/System/. Usage: node tools/fetch-smc-images.js <outDir>
const fs = require('fs'), path = require('path');
const out = process.argv[2];
if (!out) { console.error('usage: node tools/fetch-smc-images.js <outDir>'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });

global.window = {};
require(path.join(__dirname, '..', 'data', 'products.js'));
const gold = window.PRODUCTS.filter((p) => p.series === 'gold');

const BASE = 'https://www.supermicro.com/files_SYS/images/System/';
const VIEWS = ['_main.jpg', '_callout_angle.JPG', '_callout_angle1.JPG', '_callout_top.JPG', '_callout_front.JPG', '_callout_front1.JPG', '_callout_rear.JPG', '_callout_side.JPG'];
const HEADERS = {
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8', 'accept-language': 'en-US,en;q=0.9', referer: 'https://www.supermicro.com/',
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The Gold SKU (e.g. AS -2115HS-TNR-02-G2) and its base model (AS-2115HS-TNR), which Supermicro's photos are named after
function names(p) {
  const sku = p.name.split(' ').slice(-1)[0].replace(/^-/, '');
  const full = (p.name.match(/((?:SYS|AS|ASG|SSG|SBI|ARS)\s?-\s?[\w-]+)$/) || [, sku])[1].replace(/\s+/g, '');
  const base = full.replace(/-0\d-G2$/i, '');
  const spaced = (x) => x.replace(/^(AS|ASG|ARS)-/, "$1 -");
  return [...new Set([base, full, spaced(base), spaced(full)])];
}

(async () => {
  const report = {};
  for (const p of gold) {
    const got = [];
    // already fetched on an earlier run
    if (fs.readdirSync(out).some((f) => f.startsWith(p.id + "_"))) continue;
    for (const n of names(p)) {
      for (const v of VIEWS) {
        const file = n + v;
        try {
          const r = await fetch(encodeURI(BASE + file), { headers: HEADERS });
          const type = r.headers.get('content-type') || '';
          const buf = Buffer.from(await r.arrayBuffer());
          if (r.ok && type.startsWith('image/') && buf.length > 4000) {
            fs.writeFileSync(path.join(out, `${p.id}${v.replace(/\.\w+$/, '').toLowerCase()}${path.extname(v).toLowerCase()}`), buf);
            got.push(v);
          }
        } catch (e) { /* skip */ }
        await sleep(250);
      }
      if (got.length) break;
    }
    report[p.id] = got;
    console.log(p.id, got.length ? got.join(' ') : 'none');
  }
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2));
})();
