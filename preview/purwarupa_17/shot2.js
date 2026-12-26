const { chromium } = require('playwright');
const S=process.argv[2];
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const base=(farm,t)=>({money:1e12,layout:8,hero:'Nara',seenIntro:true,paid:{},tables:{rice:100,egg:100,milk:100,keju:100,kue:100},stack:[],tray:60,crate:30,vat:40,cheesePallet:40,bowl:40,cakePallet:60,hopper:40,pallet:30,pos:[-10,14.4],
  levels:{farm:farm-1,field2:18,up_rice:9,coop:1,up_egg:9,bag:5,kasir:1,kasir_spd:4,lanes:3,worker_field:1,crew_field:2,shoes:3,fert:9,worker_coop:1,cow:1,up_milk:9,more_hen:44+(t>3?150:0),hen_feed:9,coop_lv:t>3?4:2,more_cow:12,cow_feed:8,barn_lv:3,worker_cow:1,wspd_field:3,wbag_field:4,wspd_coop:3,wbag_coop:4,wspd_cow:3,wbag_cow:4,mill:1,mill_lv:3,mill_spd:8,worker_mill:1,wspd_mill:2,wbag_mill:3,creamery:1,creamery_lv:t,creamery_spd:8,up_keju:9,worker_creamery:1,wspd_creamery:2,wbag_creamery:3,bakery:1,bakery_lv:t,bakery_spd:t*4,up_kue:9,...(farm>7?{worker_bakery:1,wspd_bakery:1,wbag_bakery:3}:{})}});
 const run=async(name,save,vp,views,wait=4000)=>{
  const p=await b.newPage({viewport:vp}); p.on('pageerror',e=>console.log(name,'ERR',e.message)); p.on('console',m=>{if(m.type()==='error')console.log(name,m.text())});
  await p.addInitScript(s=>localStorage.setItem('panen-jaya-v1',JSON.stringify(s)),save);
  await p.goto('http://localhost:8777/index.html?debug'); await p.waitForFunction(()=>window.PJ,null,{timeout:180000});
  console.log(name, await p.evaluate(()=>JSON.stringify([PJ.state.levels.farm,!!PJ.bakery,PJ.layout.levelOf('bakery_lv')])));
  await p.waitForTimeout(wait);
  for(const [vn,pos,top] of views){
    await p.evaluate(([pos,top])=>{PJ.player.pos.set(pos[0],0,pos[1]); 
      if(top&&!PJ._o){PJ._o=1; const r=PJ.renderer.render.bind(PJ.renderer); const c=PJ.camera; PJ.renderer.render=(s,cam)=>{cam.position.set(top[0],90,top[1]+0.01);cam.up.set(0,0,-1);cam.lookAt(top[0],0,top[1]);cam.far=300;cam.fov=top[2];cam.updateProjectionMatrix();cam.updateMatrixWorld();PJ.sun.position.set(top[0]+14,36,top[1]+10);PJ.sun.target.position.set(top[0],0,top[1]);Object.assign(PJ.sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,far:160});PJ.sun.shadow.camera.updateProjectionMatrix();r(s,cam);}}},[pos,top||null]);
    if(top) await p.addStyleTag({content:'body>*:not(canvas):not(:has(canvas)){display:none!important}'});
    await p.waitForTimeout(2500);
    await p.screenshot({path:`${S}/w/${name}_${vn}.png`});
  }
  await p.close();
 };
 const which=(process.argv[3]||'a,b,c').split(',');
 if(which.includes('a')) await run('top9',base(9,4),{width:1380,height:1100},[['v',[-3.4,14.4],[3.4,4.4,24]]],2500);
 if(which.includes('b')) await run('hp5',base(9,4),{width:430,height:880},[['kitchen',[-10.4,15.1]],['meja',[-8,2.2]],['plaza',[-8,-6.3]]]);
 if(which.includes('c')) await run('hp1',base(7,0),{width:430,height:880},[['kitchen',[-10.5,15.2]],['meja',[-8,2.2]]]);
 await b.close();
})();
