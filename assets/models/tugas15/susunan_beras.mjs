// Koordinat lokal GLB. Gunakan sebagai posisi anak langsung dari StackBase.
// Nomor 0–7 mengisi satu lapis, mulai dari sisi depan, menjauhi ban.
export const kapasitasBeras = 48
export function slotBeras(index) {
  if (!Number.isInteger(index) || index < 0 || index >= kapasitasBeras) {
    throw new RangeError('Indeks karung harus bilangan bulat 0–47')
  }
  const kolom = index % 4
  const baris = Math.floor(index / 4) % 2
  const lapis = Math.floor(index / 8)
  return [(kolom - 1.5) * 0.46, lapis * 0.36, (0.5 - baris) * 0.38]
}

// Karung dan palet harus memiliki skala lokal 1 di bawah induk berskala global.
// Panggil saat karung sudah tiba, setelah animasi perpindahan berakhir.
export function tempatkanBeras(palet, karung, index) {
  const titik = palet.getObjectByName('StackBase')
  if (!titik) throw new Error('StackBase tidak ditemukan pada palet')
  const xyz = slotBeras(index)
  titik.add(karung)
  karung.position.set(...xyz)
  karung.rotation.set(0, index % 2 ? Math.PI : 0, 0)
  return karung
}
