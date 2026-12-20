// Opsional. Panggil sekali per instans sesudah GLTFLoader memuat aset.
// Akses contoh: const p = siapkanPabrik(root, ukuran.assets[root.name])
export function siapkanPabrik(root, data) {
  const sumbu = data.spinAxis?.toLowerCase()
  if (sumbu !== 'y' && sumbu !== 'z') throw new Error('Sumbu Spin tidak valid')
  const node = nama => {
    const obj = root.getObjectByName(nama)
    if (!obj) throw new Error(root.name + ' kehilangan ' + nama)
    return obj
  }
  const poros = node('Spin')
  const input = node('InputPoint')
  const keluar = node('ProductExit')
  const papan = data.signAreaWH ? node('SignArea') : null
  return {
    poros, input, keluar, papan,
    // Kecepatan bertanda, dalam radian per detik. Nol saat berhenti.
    putar(dt, kecepatan) {
      if (!Number.isFinite(dt) || dt < 0 || !Number.isFinite(kecepatan)) {
        throw new RangeError('Periksa durasi dan kecepatan')
      }
      poros.rotation[sumbu] = (poros.rotation[sumbu] + dt * kecepatan) % (2 * Math.PI)
    }
  }
}
