const fs=require('fs');const {open}=require('/home/user/Project-Wayfarers-Beta-/tools/chrome/pw');const SRC=fs.readFileSync('/home/user/Project-Wayfarers-Beta-/v3/hero65.js','utf8');
(async()=>{const H=await open({w:900,h:600});
 const r=await H.ev((SRC)=>{try{const A=__A,T=A.TW.get;T('(function(){'+SRC+'})()');const TPL=T('TPL'),ids=Object.keys(TPL).filter(k=>TPL[k].cls==='knight'&&TPL[k].look);const P=HTMLCanvasElement.prototype,dw=Object.getOwnPropertyDescriptor(P,'width').get;
  const cv=document.createElement('canvas');cv.width=ids.length*90;cv.height=250;const x=cv.getContext('2d');x.fillStyle='#2a2438';x.fillRect(0,0,cv.width,cv.height);x.font='11px monospace';const errs=[];
  ids.forEach((id,i)=>{x.fillStyle='#e8e0f0';x.fillText(id+' '+(TPL[id].el||[]).join('/'),i*90+2,11);try{const o=T('heroCanvas')(id,false);(x._hdDI||x.drawImage).call(x,o,i*90+5,14);}catch(e){}
   try{x.drawImage(window.__H65.h65Knight(id),i*90+5,132);}catch(e){errs.push(id+': '+String(e.stack||e).slice(0,200));}});
  return {url:cv.toDataURL(),errs,n:ids.length};}catch(e){return {err:String(e.stack||e).slice(0,500)};}},SRC);
 if(r.url)fs.writeFileSync(__dirname+'/h65k.png',Buffer.from(r.url.split(',')[1],'base64'));console.log(JSON.stringify({n:r.n,errs:r.errs,err:r.err}));await H.browser.close();})();
