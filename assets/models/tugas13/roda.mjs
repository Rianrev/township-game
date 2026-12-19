// Helper opsional. Panggil sekali per instans setelah GLTFLoader selesai.
// root = node car_1, car_2, car_3, atau scooter. Gunakan satuan meter.
export function buatPemutarRoda(root, dataAset) {
  const roda = Object.entries(dataAset.localMarkers)
    .filter(([nama]) => nama.startsWith('Wheel_'))
    .map(([nama, posisi]) => {
      const mesh = root.getObjectByName(nama)
      if (!mesh || !(posisi[1] > 0)) throw new Error('Periksa ' + nama)
      return {mesh, radius: posisi[1]}
    })
  if (!roda.length) throw new Error('Tidak ada roda')
  // Jarak bertanda dalam unit dunia, positif untuk maju sepanjang +X lokal.
  // skalaDunia = hasil akhir skala seragam dari root dan semua parent.
  return function putar(jarak, skalaDunia = 1) {
    if (!Number.isFinite(jarak) || !(skalaDunia > 0) || !Number.isFinite(skalaDunia)) {
      throw new RangeError('Jarak atau skala tidak valid')
    }
    for (const {mesh, radius} of roda) {
      mesh.rotation.z = (mesh.rotation.z - jarak / (radius * skalaDunia)) % (Math.PI * 2)
    }
  }
}
