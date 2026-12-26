import sys
p=sys.argv[1]; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("const isVisible = (d) => ","const ON_BOARD = ['farm','field2','up_rice','up_egg','up_milk','bag','kasir','kasir_spd','worker_field','shoes','fert','worker_coop','worker_cow'];\nconst isVisible = (d) => !ON_BOARD.includes(d.id) && ")
r("keju: { x: 9.2, z: -4.2, via: [6.6, -5.9], name: 'KEJU'","keju: { x: -9.4, z: -6.9, name: 'OLAHAN'")
r("  kue: { x: -8.0,","  kue: { x: -60,")
r("window.PJ = { THREE,","window.PJ = { Pad, boardCanvas, boardTexture, fitFont, drawIcon, makeItem, asset, THREE,")
r("const bakeryOpen() ? MOVED[d.id] :","") if False else None
open(p,'w').write(s)
