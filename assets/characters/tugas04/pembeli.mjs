// Injeksi dependensi dari game. Kit disiapkan sekali, lalu dipakai bersama.
// Pilih hanya satu Body per instance. Semua klip ada di Body.glb.
export async function muatKit({ THREE, loader, clone, url, json, load }) {
  const base = new URL(url, globalThis.location?.href || import.meta.url)
  const m = json ?? await fetch(new URL('manifest.json', base)).then(r => {
    if (!r.ok) throw Error('manifest.json ' + r.status)
    return r.json()
  })
  const files = [...new Set([m.base, ...Object.values(m.parts).map(v => v.file)])]
  const src = new Map(await Promise.all(files.map(async f => [f, await (load ? load(f) : loader.loadAsync(new URL(f, base).href))])))
  const byCategory = Object.fromEntries(m.categories.map(c => [c, Object.keys(m.parts).filter(k => m.parts[k].category === c)]))
  const proto = src.get(m.base)
  const attrs = ['position','normal','uv','skinIndex','skinWeight']
  const slots = Object.keys(m.palettes)
  const templates = new Map()
  for (const [key, info] of Object.entries(m.parts)) {
    const piece = src.get(info.file).scene.getObjectByName(key)
    if (!piece) throw Error('Mesh hilang ' + key)
    const both = []
    piece.traverse(o => { if (o.isSkinnedMesh) both.push(o) })
    if (both.length !== 2) throw Error('Cek material untuk ' + key)
    templates.set(key, both)
  }
  const sample = templates.values().next().value[0]
  const names = sample.skeleton.bones.map(b=>b.name)
  for (const parts of templates.values()) for(const p of parts) {
    if (p.skeleton.bones.some((b,i)=>b.name!==names[i])) throw Error('Urutan tulang berbeda')
  }
  const pick = (list,rng) => list[Math.floor(rng()*list.length)]
  function acak(rng=Math.random) {
    const body = rng()<.5 ? 'F' : 'M'
    const parts=[]
    for(const c of m.categories) {
      if (m.optional.includes(c) && rng()<.42) continue
      const ok=byCategory[c].filter(n => m.parts[n].bodies.includes(body) && !m.parts[n].incompatible.some(x => parts.includes(x)))
      if(ok.length) parts.push(pick(ok,rng))
    }
    const colors=Object.fromEntries(slots.map(k=>[k,pick(m.palettes[k],rng)]))
    if(!parts.includes('Hair_Kerudung')) colors.Hair=pick(m.palettes.Hair.slice(0,10),rng)
    else colors.Hair=pick(m.palettes.Top,rng)
    return {body,parts,colors}
  }
  function daftar({body,parts}) {
    const cat=new Set(), hide=new Set()
    for(const n of parts) {
      const a=m.parts[n]
      if(!a || a.category==='Body'||cat.has(a.category)||!a.bodies.includes(body)||a.incompatible.some(v=>parts.includes(v))) throw Error('Pilihan tidak cocok '+n)
      cat.add(a.category)
      for(const x of a.hide) hide.add(x+'_'+body)
    }
    if(m.required.some(c=>!cat.has(c))) throw Error('Kategori wajib belum lengkap')
    return Object.keys(m.parts).filter(n=>n.startsWith('Body_') && n.endsWith('_'+body) && !hide.has(n)).concat(parts)
  }
  // Bake warna ke palet sRGB kecil, bukan vertex color. Baris 0–7 Fixed, 8–13 slot.
  function texture(colors) {
    const raw=new Uint8Array(8*16*4)
    function pixel(i,hex,shade=255) {
      if(!/^#[\da-f]{6}$/i.test(hex)) throw Error('Gunakan warna #RRGGBB')
      for(let j=0;j<3;j++) raw[4*i+j]=Math.round(parseInt(hex.slice(1+2*j,3+2*j),16)*shade/255)
      raw[4*i+3]=255
    }
    m.fixed.forEach((c,i)=>pixel(i,c))
    slots.forEach((k,j)=>m.ramp.forEach((v,i)=>pixel(64+j*8+i,colors[k],v)))
    const tex=new THREE.DataTexture(raw,8,16,THREE.RGBAFormat)
    tex.colorSpace=THREE.SRGBColorSpace
    tex.magFilter=tex.minFilter=THREE.NearestFilter
    tex.needsUpdate=true
    return tex
  }
  function gabung(list) {
    const objects=list.flatMap(n=>templates.get(n))
    const count=objects.reduce((a,o)=>a+o.geometry.attributes.position.count,0)
    const size=objects.reduce((a,o)=>a+o.geometry.index.count,0)
    if(size/3+764>m.triangleLimit || count>65535) throw Error('Periksa anggaran geometri')
    const g=new THREE.BufferGeometry(),ix=new Uint16Array(size)
    for(const k of attrs){
      const dim=sample.geometry.attributes[k].itemSize
      g.setAttribute(k,new THREE.BufferAttribute(k==='skinIndex'?new Uint16Array(count*dim):new Float32Array(count*dim),dim))
    }
    let start=0,off=0
    for(const o of objects) {
      const geo=o.geometry, uv=geo.attributes.uv
      for(const k of attrs) if(k!=='uv') g.attributes[k].array.set(geo.attributes[k].array,start*geo.attributes[k].itemSize)
      const slot=slots.indexOf(o.material.name)
      for(let j=0;j<uv.count;j++){
        const row=slot<0 ? Math.floor((1-uv.getY(j))*8) : 8+slot
        g.attributes.uv.setXY(start+j,uv.getX(j),(row+.5)/16)
      }
      for(const n of geo.index.array) ix[off++]=n+start
      start+=uv.count
    }
    g.setIndex(new THREE.BufferAttribute(ix,1))
    return g
  }
  // Kerangka terpisah untuk tiap pembeli, properti dan klip dipakai bersama.
  function buat(pilihan=acak()) {
    const list=daftar(pilihan)
    const model=clone(proto.scene)
    const rig=model.getObjectByName('Pembeli')
    const skeleton=model.getObjectByName('Body_Torso_M').children.find(o=>o.isSkinnedMesh).skeleton
    for(const name of Object.keys(m.parts)) if(name.startsWith('Body_')) model.getObjectByName(name)?.removeFromParent()
    const map=texture(pilihan.colors)
    const mat=new THREE.MeshLambertMaterial({map,side:THREE.DoubleSide})
    const geo=gabung(list)
    const mesh=new THREE.SkinnedMesh(geo,mat)
    mesh.name='Pembeli_Gabungan'
    mesh.frustumCulled=false
    rig.add(mesh)
    mesh.bind(skeleton,new THREE.Matrix4())
    const mixer=new THREE.AnimationMixer(model)
    const aksi=Object.fromEntries(proto.animations.map(a=>[a.name,mixer.clipAction(a)]))
    aksi.Pay.setLoop(THREE.LoopOnce,1)
    aksi.Idle.play()
    const basketTop=model.getObjectByName('BasketTop')
    function dispose(){
      mixer.stopAllAction()
      mixer.uncacheRoot(model)
      model.removeFromParent()
      geo.dispose()
      skeleton.dispose()
      mat.dispose()
      map.dispose()
    }
    return {model,mesh,mixer,aksi,basketTop,pilihan,dispose}
  }
  return {manifest:m,acak,daftar,buat,clips:proto.animations}
}
