// Voegt de broncode en de pixelfonts samen tot één bestand: dist/index.html
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';

const root = new URL('./', import.meta.url);
const lees = (pad) => readFileSync(new URL(pad, root));
const font = (naam) => lees(`fonts/${naam}-latin-400-normal.woff2`).toString('base64');

const js = readdirSync(new URL('src/', root))
  .filter((f) => /^\d-.*\.js$/.test(f))
  .sort()
  .map((f) => lees(`src/${f}`).toString('utf8'))
  .join('');

const html = lees('src/page.html').toString('utf8')
  .replace('@@PS@@', () => font('press-start-2p'))
  .replace('@@SK@@', () => font('silkscreen'))
  .replace('@@JS@@', () => js);

mkdirSync(new URL('dist/', root), { recursive: true });
writeFileSync(new URL('dist/index.html', root), html);
console.log(`dist/index.html gemaakt (${Math.round(html.length / 1024)} kB)`);
