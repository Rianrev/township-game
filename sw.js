// Panen Jaya offline (27 Dec 2026). The game is answered from the phone's cache, whole versions at a time: a new version is downloaded next to the running one (only the
// files whose content changed) and takes over when the player taps "Perbarui" (js/pwa.js) or has closed the game. `pwa/buat_sw.js` writes the file list on every
// Netlify or Vercel deploy (netlify.toml, vercel.json); without a list (the repo as it is) this worker does nothing and everything comes from the network.
const FILES = null; // { path: hash of its content }
const CACHE = 'panen-jaya', ROOT = new URL('./', self.location).href;
const keyOf = (path) => `${ROOT}${path}?isi=${FILES[path]}`;
const plain = (r) => (r.redirected ? new Response(r.body, { headers: r.headers }) : r); // a page may not be answered with a redirected response

async function download(cache, path) {
  const r = await fetch(path === 'index.html' ? ROOT : ROOT + path, { cache: 'no-cache' }); // no-cache: what the browser already has is only checked, not loaded again
  if (!r.ok) throw new Error(`${path} ${r.status}`);
  await cache.put(keyOf(path), plain(r));
}
self.addEventListener('install', (e) => e.waitUntil((async () => {
  if (!FILES) return;
  const cache = await caches.open(CACHE), have = new Set((await cache.keys()).map((q) => q.url)), todo = Object.keys(FILES).filter((path) => !have.has(keyOf(path)));
  // six at a time; when one fails the whole version is not used, and the next try goes on with what is there
  await Promise.all(Array.from({ length: 6 }, async () => { while (todo.length) await download(cache, todo.pop()); }));
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE), keep = new Set(FILES ? Object.keys(FILES).map(keyOf) : []);
  await Promise.all((await cache.keys()).filter((q) => !keep.has(q.url)).map((q) => cache.delete(q)));
})()));
self.addEventListener('message', (e) => { if (e.data === 'pakai') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (!FILES || e.request.method !== 'GET' || !u.href.startsWith(ROOT)) return;
  const path = decodeURIComponent(u.href.slice(ROOT.length).split(/[?#]/)[0]) || 'index.html';
  if (!Object.hasOwn(FILES, path)) return;
  e.respondWith((async () => (await (await caches.open(CACHE)).match(keyOf(path))) || fetch(e.request))()); // (the phone may have thrown the cache away)
});
