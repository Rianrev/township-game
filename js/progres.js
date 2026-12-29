// Salin / Tempel Progres in the menu (29 Dec 2026): takes the save to another address or phone (Netlify → Vercel, Safari → app), where the browser keeps a storage of its own.
// The code is "PJ1." + a checksum + "." + the save as base64url. What is pasted is checked and never run or shown as HTML.
const $ = (id) => document.getElementById(id);
const sum = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0; return h.toString(36); };
export function pack(save) {
  const b = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(save)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `PJ1.${sum(b)}.${b}`;
}
const plain = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const numbers = (o) => plain(o) && Object.values(o).every((v) => Number.isFinite(v) && v >= 0);
// the save in a pasted text, or null. Chat apps add spaces and line breaks, and people paste words around it
export function unpack(text) {
  const m = /PJ1\.([a-z0-9]+)\.([\w-]+)/.exec(String(text).replace(/\s+/g, ''));
  if (!m || sum(m[2]) !== m[1]) return null;
  try {
    const s = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[2].replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))));
    return plain(s) && Number.isFinite(s.money) && s.money >= 0 && numbers(s.levels) && (s.paid === undefined || numbers(s.paid)) ? s : null;
  } catch (e) { return null; }
}

// current(): the save as it is now; load(save): puts a save in its place and starts the game again
export function createProgres({ current, load, fmt }) {
  document.body.insertAdjacentHTML('beforeend', `<div id="progres" class="hidden"><div class="panel" role="dialog" aria-labelledby="progresTitle"><h2 id="progresTitle"></h2><p class="small" id="progresNote"></p>
    <textarea id="progresCode" rows="4" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Kode progres"></textarea><p class="small" id="progresMsg" role="status"></p>
    <button type="button" id="progresGo" class="big"></button><button type="button" id="progresClose" class="big plain">Tutup</button></div></div>`);
  $('btnReset').insertAdjacentHTML('beforebegin', '<div class="two"><button type="button" id="btnCopy" class="big plain">Salin Progres</button><button type="button" id="btnPaste" class="big plain">Tempel Progres</button></div>');
  const box = $('progres'), code = $('progresCode'), go = $('progresGo'), msg = $('progresMsg');
  let copying = false, armed = null;
  const about = (s) => `Farm Lv${(s.levels.farm || 0) + 1}, uang ${fmt(s.money)}`;
  function open(copy) {
    copying = copy; armed = null; $('menu').classList.add('hidden'); box.classList.remove('hidden'); msg.textContent = ''; go.classList.remove('danger');
    $('progresTitle').textContent = copy ? 'Salin Progres' : 'Tempel Progres';
    $('progresNote').textContent = copy ? 'Salin kode ini, lalu buka game di tempat baru dan pilih Tempel Progres.' : 'Tempel kode dari Salin Progres di sini.';
    code.readOnly = copy; code.value = copy ? pack(current()) : ''; code.placeholder = copy ? '' : 'PJ1.…'; go.textContent = copy ? 'Salin Kode' : 'Pakai Progres Ini';
    if (copy) msg.textContent = about(current());
  }
  $('btnCopy').addEventListener('click', () => open(true));
  $('btnPaste').addEventListener('click', () => open(false));
  $('progresClose').addEventListener('click', () => box.classList.add('hidden'));
  code.addEventListener('input', () => { armed = null; msg.textContent = ''; go.textContent = 'Pakai Progres Ini'; go.classList.remove('danger'); });
  for (const e of ['keydown', 'keyup']) code.addEventListener(e, (ev) => ev.stopPropagation()); // WASD walks
  go.addEventListener('click', async () => {
    if (copying) {
      let ok = false;
      try { await navigator.clipboard.writeText(code.value); ok = true; } catch (e) { code.focus(); code.select(); try { ok = document.execCommand('copy'); } catch (e2) { /* by hand */ } }
      msg.textContent = ok ? 'Kode tersalin.' : 'Tidak bisa menyalin otomatis. Tekan lama kodenya, lalu pilih Salin.';
      return;
    }
    if (armed) { load(armed); return; }
    const s = unpack(code.value);
    if (!s) { msg.textContent = code.value.trim() ? 'Kodenya tidak lengkap atau salah. Salin lagi dari awal sampai akhir.' : 'Tempel kodenya dulu.'; return; }
    armed = s; msg.textContent = `Isi kode: ${about(s)}. Progres di sini (${about(current())}) akan diganti.`; go.textContent = 'Ya, ganti progres'; go.classList.add('danger');
  });
}
