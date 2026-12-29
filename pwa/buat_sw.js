// Writes the list of the game's files, each with a hash of its content, into sw.js. Netlify and Vercel run it on every deploy (netlify.toml, vercel.json), so nobody has to remember it and the
// version in the repo stays without a list. Left out: what the game never asks for on the web (Blender files, notes, the .json copies of .glb files for claude.ai).
// usage: node pwa/buat_sw.js [folder]
const fs = require('fs'), path = require('path'), { createHash } = require('crypto');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..')), files = {}; let bytes = 0;
const COPIES = new Set(['assets/characters/characters.json', 'assets/fonts/poppins.json']);
const add = (rel) => {
  const f = path.join(root, rel);
  if (fs.statSync(f).isDirectory()) return fs.readdirSync(f).sort().forEach((n) => n[0] !== '.' && add(`${rel}/${n}`));
  if (!/\.(html|css|js|webmanifest|glb|json|png|jpg|webp|svg|mp3|woff2)$/.test(rel) || COPIES.has(rel) || (rel.endsWith('.json') && fs.existsSync(f.slice(0, -4) + 'glb'))) return;
  const b = fs.readFileSync(f); bytes += b.length; files[rel] = createHash('sha256').update(b).digest('hex').slice(0, 12);
};
for (const rel of ['index.html', 'style.css', 'manifest.webmanifest', 'js', 'lib', 'assets', 'pwa/ikon-192.png']) add(rel);
const sw = path.join(root, 'sw.js'), s = fs.readFileSync(sw, 'utf8'), line = /^const FILES = .*?;( \/\/.*)?$/m;
if (!line.test(s)) throw new Error('sw.js: the line "const FILES = ..." is missing');
fs.writeFileSync(sw, s.replace(line, () => `const FILES = ${JSON.stringify(files)}; // { path: hash of its content }`));
console.log(`sw.js: ${Object.keys(files).length} files, ${(bytes / 1e6).toFixed(1)} MB`);
