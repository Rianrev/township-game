const L=require('./lib'),{full}=require('./save');const k=process.argv[2],W=__dirname+'/w/';const I3=[['rice_sack',128,.8],['cheese',46,.4],['egg',0,0]],I5=[['rice_sack',128,.8],['cheese',46,.4],['egg',0,0],['milk',305,.9],['rice',77,.5]];
(async()=>{const b=await L.open();const s=full(9,5,{money:3e6,pos:[-9.6,-2.6]});s.levels.truck=1;
 {const p=await L.page(b,s,{width:1300,height:1040},{port:k==='old'?8765:8766});await p.waitForTimeout(3500);await L.top(p,[9.1,8.5,29]);await p.waitForTimeout(2500);await p.screenshot({path:W+'land_'+k+'.png'});console.log(k,'errs',p.errs.length)}
 await b.close()})();
