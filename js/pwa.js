// Panen Jaya as an app (27 Dec 2026): offline play (sw.js), "Pasang di HP" in the menu, and a bar when a new version is ready. Not part of the claude.ai version, whose
// index.html does not load this file. On localhost only with ?pwa, or the tests would run an old version.
const $ = (id) => document.getElementById(id);
const local = /^(localhost|127\.)/.test(location.hostname) && !new URLSearchParams(location.search).has('pwa');
const asApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// ----- Install -----
let ask = null; // the browser's own install question
const btn = document.createElement('button'), note = document.createElement('p');
btn.type = 'button'; btn.id = 'btnInstall'; btn.className = 'big install'; btn.textContent = '📲 Pasang di HP'; btn.hidden = true;
note.className = 'small'; note.id = 'installNote'; note.hidden = true;
$('btnReset').before(btn, note);
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e; btn.hidden = false; });
addEventListener('appinstalled', () => { ask = null; btn.hidden = note.hidden = true; });
if (iOS && !asApp) { // iOS has no install question, and the app gets a storage of its own
  btn.hidden = false;
  note.textContent = 'Di Safari: tekan tombol Bagikan, lalu “Tambahkan ke Layar Utama”. Progres di Safari tidak ikut pindah ke aplikasi.';
}
btn.addEventListener('click', async () => {
  if (!ask) { note.hidden = !note.hidden; return; }
  const q = ask; ask = null; btn.hidden = true; // it can be asked only once; the browser offers it again later
  await q.prompt();
});
if (asApp) navigator.storage?.persist?.().catch(() => {}); // so the phone does not clear the save when it runs out of space

// ----- Offline and updates -----
function offer(worker) {
  if ($('update')) return;
  const bar = document.createElement('div'); bar.id = 'update'; bar.setAttribute('role', 'status');
  bar.innerHTML = '<span>Versi baru sudah siap</span><button type="button" class="now">Perbarui</button><button type="button" class="later" aria-label="Nanti saja">✕</button>';
  bar.querySelector('.now').addEventListener('click', (e) => {
    e.currentTarget.disabled = true;
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }); // the game saves itself when the page goes
    worker.postMessage('pakai');
  });
  bar.querySelector('.later').addEventListener('click', () => bar.remove()); // it is used anyway once the game has been closed
  document.body.append(bar);
}
async function start() {
  const reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
  const watch = (w) => w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); });
  if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
  watch(reg.installing); reg.addEventListener('updatefound', () => watch(reg.installing));
  if (reg.active) reg.update().catch(() => {}); // the browser itself only looks when it feels like it
  let last = Date.now(); // a game that stays open for days: looks again when the player comes back to it
  addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - last > 30 * 60e3) { last = Date.now(); reg.update().catch(() => {}); } });
}
if ('serviceWorker' in navigator && isSecureContext && !local) {
  // after the farm is there, so the downloads do not slow the start down
  const loading = $('loading'), go = () => start().catch((e) => console.warn('offline play not available', e));
  if (loading.classList.contains('gone')) go();
  else new MutationObserver((_, o) => { if (loading.classList.contains('gone')) { o.disconnect(); go(); } }).observe(loading, { attributes: true, attributeFilter: ['class'] });
}
