const fs=require('fs');const {open}=require('/home/user/Project-Wayfarers-Beta-/tools/chrome/pw');
const GAME=`(function(){
  class PGS extends PG{
    constructor(w,h,S){super(w,h,0,0);this.S=S;this.W=w*S;this.H=h*S;this.A=new Array(this.W*this.H).fill(0);this.a=null;}
    raw(X,Y,k){if(X>=0&&Y>=0&&X<this.W&&Y<this.H)this.A[Y*this.W+X]=k||0;}
    s(x,y,k){const S=this.S;x=Math.round(x*S);y=Math.round(y*S);const n=(x%S||y%S)?1:S;for(let j=0;j<n;j++)for(let i=0;i<n;i++)this.raw(x+i,y+j,k);return this;}
    g(x,y){return(x<0||y<0||x>=this.w||y>=this.h)?0:this.A[Math.floor(y*this.S)*this.W+Math.floor(x*this.S)];}
    rect(x,y,w,h,k){const S=this.S;for(let j=Math.round(y*S);j<Math.round((y+h)*S);j++)for(let i=Math.round(x*S);i<Math.round((x+w)*S);i++)this.raw(i,j,k);return this;}
    ell(cx,cy,rx,ry,k){const S=this.S;cx*=S;cy*=S;rx*=S;ry*=S;for(let y=Math.floor(cy-ry-1);y<=Math.ceil(cy+ry+1);y++)for(let x=Math.floor(cx-rx-1);x<=Math.ceil(cx+rx+1);x++){const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1)this.raw(x,y,k);}return this;}
    poly(P0,k){const S=this.S,P=P0.map(p=>[p[0]*S,p[1]*S]);let y0=1e9,y1=-1e9;P.forEach(p=>{y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);});
      for(let y=Math.floor(y0);y<=Math.ceil(y1);y++){const yc=y+.5,xs=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if((a[1]<=yc&&b[1]>yc)||(b[1]<=yc&&a[1]>yc))xs.push(a[0]+(yc-a[1])/(b[1]-a[1])*(b[0]-a[0]));}
        xs.sort((p,q)=>p-q);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.round(xs[i]);x<Math.round(xs[i+1]);x++)this.raw(x,y,k);}return this;}
    line(x0,y0,x1,y1,k,t){t=t||1;const S=this.S,n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1)*2*S;const r=(t<=1?.5:t/2+.15)*S;
      for(let i=0;i<=n;i++){const x=(x0+(x1-x0)*i/n+.5)*S,y=(y0+(y1-y0)*i/n+.5)*S;for(let Y=Math.floor(y-r);Y<=Math.ceil(y+r);Y++)for(let X=Math.floor(x-r);X<=Math.ceil(x+r);X++){const dx=X+.5-x,dy=Y+.5-y;if(dx*dx+dy*dy<=r*r)this.raw(X,Y,k);}}return this;}
  }
  const bsh0=bsh;
  bsh=function(g,ops,K,o){if(!(g instanceof PGS))return bsh0.apply(this,arguments);o=o||{};const S=g.S,t=new PGS(g.w,g.h,S),cap=(o.cap||12)*S,bias=o.bias||0;ops.forEach(p=>bop(t,p));const A=t.A,W=t.W,H=t.H;
    const at=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&A[y*W+x];const dep=(x,y,dx,dy)=>{let n=0;while(n<cap&&at(x+dx*(n+1),y+dy*(n+1)))n++;return n;};
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!A[y*W+x])continue;const u=dep(x,y,-1,-1),d=dep(x,y,1,1),s=(u+.5)/(u+d+1)+bias;g.raw(x,y,s<.2?K[0]:s<.6?K[1]:s<.84?K[2]:K[3]);}return g;};
  window.__hi=function(art,fn){const s=MON_SIZE(art),g=new PGS(s,s,2),o=(fn||MART[art])(g,null);const pal=Object.assign({},o.pal);if(!fn&&MEXTRA[art])MEXTRA[art](g,pal);
    return paintHD({w:g.W,h:g.H,a:g.A,ox:0,oy:0},pal,{flat:o.flat||'',rim:o.rim,glow:o.glow,tex:monTex(art)});};
  window.__ck2=function(g,f){const F=mfr(f),B=F.b?1:0,sl='abcd',fe='efgh';
    g.ell(30,57.5,27,2.4,'D');
    // a wide braced stance: the near leg planted forward
    bsh(g,[['p',[[11,37],[23,37],[22,51],[25,57],[7,57],[9,51]]],['p',[[36,38],[47,37],[51,51],[54,57],[37,57],[38,51]]]],sl);
    g.path([[15,40],[17,45],[15,50]],'x');g.path([[43,40],[42,45],[45,50]],'x');g.px([[14.5,43],[18,47.5],[46,44],[41.5,49]],'y');
    bsh(g,[['r',8,53.5,16,2.5],['r',37.5,53.5,15.5,2.5]],fe);
    [[10,54.5],[13,54.5],[16,54.5],[19,54.5],[22,54.5],[40,54.5],[43,54.5],[46,54.5],[49,54.5]].forEach(p=>g.s(p[0],p[1],'h'));
    bsh(g,[['r',11.5,45,10.5,2.6],['r',38,45,10.5,2.6]],fe);g.px([[13,46],[16.5,46],[20,46],[40,46],[43.5,46],[47,46]],'h');               // knee bands
    // the great torso, leaning in: the left shoulder dropped and forward
    bsh(g,[['p',[[8,24],[15,14],[43,11],[52,18],[49,31],[43,42],[17,43],[11,34]]]],sl,{cap:14});
    [[15,23,19,40],[45,20,41,40],[23,16,22,31],[37,14,38,30],[19,40,41,40]].forEach(q=>g.line(q[0],q[1],q[2],q[3],'c'));
    g.path([[15,23],[19.5,28],[17,34.5],[21.5,40]],'x');g.path([[45,20],[40,25],[43,32],[38,40]],'x');g.path([[23,16],[25.5,22],[23.5,25]],'x');g.path([[37,14],[35,21],[36.5,24]],'x');
    g.px([[19,29],[42,26],[24.5,21],[35.5,19]],'y');
    // belt of iron with rivets, and the furnace behind a grate
    bsh(g,[['r',16,38,28,4.5]],fe);for(let x=18;x<=42;x+=3)g.s(x,40,'h');g.line(16,38,44,38,'e');
    bsh(g,[['e',29.5,28,8.2,8.2]],fe);g.ell(29.5,28,6.2,6.2,'K');g.ell(29.5,28,5.4,5.4,B?'y':'x');g.ell(29.5,28,3.2,3.2,B?'W':'y');g.ell(28.6,27,1.2,1.2,'W');
    for(let i=-1;i<=1;i++)g.line(29.5+i*3.4,22,29.5+i*3.4,34,'e');g.line(23.5,28,35.5,28,'f');
    [[29.5,19.4],[29.5,36.6],[21,28],[38,28]].forEach(p=>g.s(p[0],p[1],'h'));
    // pauldrons: heavier domes with longer horns
    bsh(g,[['e',10,21,10.4,8.2],['k',5,16,1.5,6,5.6],['k',12,14,9.5,3,5.4],['k',16,15,19,7,4]],fe);bsh(g,[['e',50,17,9.8,7.8],['k',55,12,58,3,5.4],['k',48,11,50,2,5.2],['k',44,12,42,5,4]],fe);
    g.px([[6,20],[10,24],[14,22],[46,19],[50,21],[54,17]],'h');g.line(2,22,18,24,'f');g.line(42,19,58,18,'f');
    // the left arm brought up: a clenched fist of slag, cracks lit from inside
    bsh(g,[['t',[[8,27],[3,34],[7,41]],6,5.2],['e',10,43,7.4,6.4]],sl);
    g.path([[5,41],[9,43.5],[7,47]],'x');g.path([[11,40],[13,44]],'x');g.px([[4,45],[14,46],[9,48.5]],'y');
    [[5,38.5],[8.5,37.5],[12,37.5],[15,39]].forEach(p=>bsh(g,[['k',p[0],p[1]+1.5,p[0]-.5,p[1]-1.5,2.4]],fe));  // knuckle studs
    // the right arm raised higher, the maul tipped forward ready to fall
    bsh(g,[['t',[[51,20],[57,15],[55,8]],5,4.6],['e',55,8,4.8,4.6]],sl);
    bsh(g,[['p',[[52.5,33],[56.5,32.5],[53,2],[49,2.5]]]],fe);
    bsh(g,[['p',[[39,2],[57.5,.5],[59,11],[41,13]]]],fe);g.line(40.5,7.5,58,6,'x');g.line(41.5,12,59,10.5,'f');g.px([[44,3],[49,2.5],[54,2]],'h');g.px([[45,8.5],[50,8],[55,7.5]],'h');
    g.path([[43,2],[45,5]],'x');g.path([[56,1],[55,4]],'x');
    // the head: lowered between the shoulders, a helm with slanted ember eyes, a grille of teeth, a taller crown
    bsh(g,[['p',[[22.5,8],[36.5,7],[37.5,15.5],[34,21],[26,21],[22,16]]]],fe);
    g.poly([[24.5,10],[35.5,9.5],[35.5,13],[24.5,13]],'K');g.poly([[25.5,10.2],[29,11.4],[29,12.8],[25.5,12.2]],B?'y':'x');g.poly([[34.5,10],[31,11.4],[31,12.8],[34.5,12.2]],B?'y':'x');
    g.line(22.5,9,37,8.2,'e');g.line(25,17,35,17,'f');for(let x=26;x<=34;x+=2){g.s(x,18,'K');g.s(x,18.5,'K');}g.line(29.5,13.5,29.5,16,'f');
    bsh(g,[['k',24,7,20.5,1,4.6],['k',27.5,6.6,26.5,0,4.6],['k',31.5,6.3,32.5,0,4.6],['k',35.5,6.2,39,1,4.6]],fe);
    g.line(22.5,7,36.5,6,'x');g.px([[20.5,1+B],[26.5,.5+B],[32.5,.5+B],[39,1+B]],'y');g.ell(29.5,6.4,1.2,1.2,'y');
    // embers
    g.px(B?[[4,12],[57,42],[2,36],[44,52],[20,4]]:[[3,14],[58,44],[1,38],[46,50],[19,6]],'x');g.px([[1,30],[59,30]],'y');
    return {pal:Object.assign({},bT4(sl,'#5a4640',{cool:'#2a1020'}),bT4(fe,'#7a8094'),{x:'#ff7a1e',y:'#ffd860',W:'#fff4c8',K:'#0e0608',D:'#1a0e0c'}),flat:'xyWK',glow:'#ff7a2a',rim:'#1a0a08'};};
})()`;
(async()=>{const H=await open({w:900,h:600});
 const r=await H.ev((GAME)=>{const A=__A;A.TW.get(GAME);const P=HTMLCanvasElement.prototype,dw=Object.getOwnPropertyDescriptor(P,'width').get,dh=Object.getOwnPropertyDescriptor(P,'height').get;
  const raw=c=>{const w=dw.call(c),h=dh.call(c),d=document.createElement('canvas');d.width=w;d.height=h;const x=d.getContext('2d');(x._hdDI||x.drawImage).call(x,c,0,0);return {w,h,url:d.toDataURL()};};
  const out={};try{out.ckA=raw(window.__hi('cinderking'));}catch(e){out.errA=String(e.stack||e).slice(0,300);}try{out.ckB=raw(window.__hi('cinderking',window.__ck2));}catch(e){out.errB=String(e.stack||e).slice(0,400);}
  for(const a of ['drake','thornwarden','stormling','ashwraith','frostwolf']){try{out['A_'+a]=raw(window.__hi(a));}catch(e){out['err_'+a]=String(e).slice(0,200);}}
  return out;},GAME);
 for(const k in r){if(r[k].url)fs.writeFileSync(__dirname+'/'+k+'.png',Buffer.from(r[k].url.split(',')[1],'base64'));console.log(k,r[k].w?r[k].w+'x'+r[k].h:r[k]);}
 await H.browser.close();})();
