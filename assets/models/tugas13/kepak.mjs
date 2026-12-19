// Panggil sekali per instans, segera setelah impor dan sebelum sayap diputar.
// Gunakan kepak(sudutRadian) setiap frame. Positif mengangkat kedua sayap.
export function buatKepak(root) {
  const sendi = ['WingL', 'WingR'].map((nama, i) => {
    const sayap = root.getObjectByName(nama)
    if (!sayap || !sayap.quaternion) throw new Error('Tidak ditemukan ' + nama)
    const q = sayap.quaternion
    return { q, x: q.x, y: q.y, z: q.z, w: q.w, arah: i === 0 ? -1 : 1 }
  })
  return function kepak(sudut) {
    if (!Number.isFinite(sudut)) throw new RangeError('Gunakan sudut dalam radian')
    const c = Math.cos(sudut / 2), s = Math.sin(sudut / 2)
    for (const {q, x, y, z, w, arah} of sendi) {
      const a = arah * s
      // qAwal * rotasiX(sudutLokal), tanpa akumulasi atau alokasi quaternion.
      q.set(x*c+w*a, y*c+z*a, z*c-y*a, w*c-x*a)
    }
  }
}
