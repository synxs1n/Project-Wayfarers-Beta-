const fs=require('fs');const {open}=require('/home/user/Project-Wayfarers-Beta-/tools/chrome/pw');
(async()=>{const H=await open({w:900,h:600});
 const r=await H.ev(()=>{const A=__A,T=A.TW.get,P=HTMLCanvasElement.prototype,dw=Object.getOwnPropertyDescriptor(P,'width').get,dh=Object.getOwnPropertyDescriptor(P,'height').get;
  const out={};const raw=c=>{const w=dw.call(c),h=dh.call(c),d=document.createElement('canvas');d.width=w;d.height=h;const x=d.getContext('2d');(x._hdDI||x.drawImage).call(x,c,0,0);return {w,h,url:d.toDataURL()};};
  const hc=T('heroCanvas'),wc=T('walkerCanvas'),TPL=T('TPL'),hl=T('heroLook');
  ['oren','halden','maelis','corwin'].forEach(id=>{out['h_'+id]=raw(hc(id,false));['front','side','back'].forEach(v=>{try{out['w_'+id+'_'+v]=raw(wc('smp:'+id+v,hl(id),TPL[id].el,id,v,0));}catch(e){out['err_'+id+v]=String(e);}});});
  [].forEach(a=>{try{out['m_'+a]=raw(A.monCanvas(a));}catch(e){out['err_'+a]=String(e);}});
  out.arts=Object.keys(T('MART')).slice(0,80).join(',');return out;});
 for(const k in r){if(r[k].url)fs.writeFileSync(__dirname+'/'+k+'.png',Buffer.from(r[k].url.split(',')[1],'base64'));console.log(k,r[k].w?r[k].w+'x'+r[k].h:r[k]);}
 await H.browser.close();})();
