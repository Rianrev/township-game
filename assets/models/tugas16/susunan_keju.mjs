// Koordinat lokal GLB. Gunakan sebagai posisi anak langsung dari StackBase.
// Nomor 0–7 mengisi satu lapis, mulai dari sisi depan, menjauhi ban.
export const kapasitasKeju = 64
export function slotKeju(index) {
  if (!Number.isInteger(index) || index < 0 || index >= kapasitasKeju) {
    throw new RangeError('Indeks keju harus bilangan bulat 0–63')
  }
  const kolom = index % 4
  const baris = Math.floor(index / 4) % 2
  const lapis = Math.floor(index / 8)
  return [(kolom - 1.5) * 0.46, lapis * 0.20, (0.5 - baris) * 0.40]
}

// Keju dan palet harus memiliki skala lokal 1 di bawah induk berskala global.
// Panggil saat keju sudah tiba, setelah animasi perpindahan berakhir.
export function tempatkanKeju(palet, keju, index) {
  const titik = palet.getObjectByName('StackBase')
  if (!titik) throw new Error('StackBase tidak ditemukan pada palet')
  const xyz = slotKeju(index)
  titik.add(keju)
  keju.position.set(...xyz)
  keju.rotation.set(0, (Math.floor(index / 8) % 2 ? 16 : -11) * Math.PI / 180, 0)
  return keju
}
