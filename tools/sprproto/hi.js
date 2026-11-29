const fs=require('fs');const {open}=require('/home/user/Project-Wayfarers-Beta-/tools/chrome/pw');
(async()=>{const H=await open({w:900,h:600});
 const r=await H.ev((arts)=>{const A=__A,T=A.TW.get,PG=T('PG'),MART=T('MART'),MEXTRA=T('MEXTRA'),paintHD=T('paintHD'),monTex=T('monTex'),MON_SIZE=T('MON_SIZE');
  const P=HTMLCanvasElement.prototype,dw=Object.getOwnPropertyDescriptor(P,'width').get,dh=Object.getOwnPropertyDescriptor(P,'height').get;
  const raw=c=>{const w=dw.call(c),h=dh.call(c),d=document.createElement('canvas');d.width=w;d.height=h;const x=d.getContext('2d');(x._hdDI||x.drawImage).call(x,c,0,0);return {w,h,url:d.toDataURL()};};
  class PGS extends PG{
    constructor(w,h,S){super(w,h,0,0);this.S=S;this.W=w*S;this.H=h*S;this.A=new Array(this.W*this.H).fill(0);this.a=null;}
    raw(X,Y,k){if(X>=0&&Y>=0&&X<this.W&&Y<this.H)this.A[Y*this.W+X]=k||0;}
    s(x,y,k){const S=this.S;x=Math.floor(x)*S;y=Math.floor(y)*S;for(let j=0;j<S;j++)for(let i=0;i<S;i++)this.raw(x+i,y+j,k);return this;}
    g(x,y){return(x<0||y<0||x>=this.w||y>=this.h)?0:this.A[(Math.floor(y)*this.S)*this.W+Math.floor(x)*this.S];}
    ell(cx,cy,rx,ry,k){const S=this.S;cx*=S;cy*=S;rx*=S;ry*=S;for(let y=Math.floor(cy-ry-1);y<=Math.ceil(cy+ry+1);y++)for(let x=Math.floor(cx-rx-1);x<=Math.ceil(cx+rx+1);x++){const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1)this.raw(x,y,k);}return this;}
    poly(P0,k){const S=this.S,P=P0.map(p=>[p[0]*S,p[1]*S]);let y0=1e9,y1=-1e9;P.forEach(p=>{y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);});
      for(let y=Math.floor(y0);y<=Math.ceil(y1);y++){const yc=y+.5,xs=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if((a[1]<=yc&&b[1]>yc)||(b[1]<=yc&&a[1]>yc))xs.push(a[0]+(yc-a[1])/(b[1]-a[1])*(b[0]-a[0]));}
        xs.sort((p,q)=>p-q);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.round(xs[i]);x<Math.round(xs[i+1]);x++)this.raw(x,y,k);}return this;}
    line(x0,y0,x1,y1,k,t){t=t||1;const S=this.S,n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1)*2*S;const r=(t<=1?.5:t/2+.15)*S;
      for(let i=0;i<=n;i++){const x=(x0+(x1-x0)*i/n+.5)*S,y=(y0+(y1-y0)*i/n+.5)*S;for(let Y=Math.floor(y-r);Y<=Math.ceil(y+r);Y++)for(let X=Math.floor(x-r);X<=Math.ceil(x+r);X++){const dx=X+.5-x,dy=Y+.5-y;if(dx*dx+dy*dy<=r*r)this.raw(X,Y,k);}}return this;}
  }
  const out={};
  for(const art of arts){try{const s=MON_SIZE(art),g=new PGS(s,s,2),o=MART[art](g,null);const pal=Object.assign({},o.pal);if(MEXTRA[art])MEXTRA[art](g,pal);
    const c=paintHD({w:g.W,h:g.H,a:g.A,ox:0,oy:0},pal,{flat:o.flat||'',rim:o.rim,glow:o.glow,tex:monTex(art)});out['hi_'+art]=raw(c);out['m_'+art]=raw(A.monCanvas(art));}catch(e){out['err_'+art]=String(e&&e.stack||e).slice(0,300);}}
  return out;},process.argv.slice(2));
 for(const k in r){if(r[k].url)fs.writeFileSync(__dirname+'/'+k+'.png',Buffer.from(r[k].url.split(',')[1],'base64'));console.log(k,r[k].w?r[k].w+'x'+r[k].h:r[k]);}
 await H.browser.close();})();
