// Gunakan hasil GLTFLoader dan data JSON asli dari paket yang sama.
// Contoh untuk Three.js dengan impor ESM. Simpan instance dan mixer per hewan.
export function assetRoot(gltf, name) {
  const node = gltf.scene.children.find(o => o.name === name);
  if (!node) throw new Error('Akar aset tidak ada: ' + name);
  return node;
}

export function animalClips(gltf, manifest, rootName) {
  const row = manifest.assets.find(a => a.root === rootName);
  if (!row?.animations) throw new Error('Data animasi tidak ada: ' + rootName);
  const result = {};
  for (const {index, name, durationS} of row.animations) {
    const clip = gltf.animations[index];
    if (!clip || Math.abs(clip.duration - durationS) > 0.0001 ||
        !clip.tracks.some(t => t.name.split('.')[0] === rootName + '_Body')) {
      throw new Error('Periksa versi GLB, indeks dan nama tulang untuk ' + rootName);
    }
    result[name] = clip;
  }
  return result;
}

// Nama StackBase dapat diberi akhiran otomatis oleh loader.
export function crateBase(crate) {
  const marker = crate.children.find(c => /^StackBase(?:[._][0-9]+)?$/.test(c.name));
  if (!marker) throw new Error('StackBase tidak ditemukan pada ' + crate.name);
  return marker;
}

// Kembalikan posisi lokal terhadap StackBase, untuk grid yang berpusat di wadah.
// Nomor barang mulai dari 0. Satuan meter sebelum skala game 0,85.
export function slot(manifest, product, i) {
  if (!Number.isInteger(i) || i < 0) throw new Error('Indeks harus bilangan bulat nonnegatif');
  const tray = manifest.assets.find(a => a.root === product + '_crate');
  const item = manifest.assets.find(a => a.root === product);
  if (!tray || !item) throw new Error('Tidak ada wadah untuk ' + product);
  const [nx,nz] = tray.countXZ;
  const [dx,dz] = tray.spacingXZm;
  return [(i % nx - (nx - 1)/2)*dx,
          Math.floor(i/(nx*nz))*item.stackIncrementM,
          (Math.floor(i/nx)%nz - (nz - 1)/2)*dz];
}

// Untuk memperbanyak hewan, impor clone dari 'three/addons/utils/SkeletonUtils.js'.
// const pet = clone(assetRoot(gltf, 'chicken'));
// const clips = animalClips(gltf, manifest, 'chicken');
// const mixer = new THREE.AnimationMixer(pet);
// mixer.clipAction(clips.Walk).play();
// Panggil mixer.update(deltaDetik) setiap frame.
// const tray = assetRoot(gltf, 'egg_crate').clone(true);
// const base = crateBase(tray);
// const egg = assetRoot(gltf, 'egg').clone(true);
// base.add(egg);
// egg.position.fromArray(slot(manifest, 'egg', 0));
// Gunakan InstancedMesh untuk barang yang ditampilkan dalam jumlah besar.
