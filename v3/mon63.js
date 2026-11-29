// ===== mon63.js (v0.22.63): battle foes painted at the screen's own detail; three bosses reworked =====
// Asked: "i like the regular enemy redesigns so far and the bosses are getting closer, i like the added detail and new stance ... fix
// weirdnesses like this [hands that look like blobs] across all designs", then "ok go ahead with the updates, dont forget guardians and other
// minibosses". The owner had turned down every redraw in another style: "their current designs are good, i just want their detail and stances
// to be looking better". So the drawings stay (MART: art.js, art3.js, monsters2.js); what changes is the grid they are drawn on.
//  1 In battle a foe was drawn on its 40 or 60 px key grid, doubled with Scale2x and then stretched to the stage (battle11.js: apx backing
//    pixels per art pixel). Now the same drawing code runs on a grid that is already apx times finer (PGS: every ellipse, polygon, line and
//    shaded shape is rasterised at that density; single key pixels become blocks), bsh shades at that density too, and paintHD lights it
//    with no Scale2x (opt.k1). One painted pixel is one backing pixel on every screen: curves are round, lines are thin, no resample.
//    Every foe goes this way: enemies, elites, Scourges, Calamities, guardians (sites.js MINI_BIG), the Riftkeeper, echoes.
//    Below M63.min backing pixels per art pixel (small phones) the old path stays: there is no room for more detail there.
//  2 The outer glow keeps its width in art pixels (paintHD's is 3 bitmap pixels whatever the density).
//  3 Reworked drawings (same designs, new stance, real hands, more detail; half pixel coordinates land on the finer grid):
//    Cinderking Varroth, Thornback Warden, Maelstrom Drake. The rest follow in batches (docs/sprites63.md).
// Not changed: the shared canvases outside battle (Bestiary, cards, the map), heroes, the key grids' sizes, unit boxes and slots.
const M63={on:true,min:3,max:10,glow:1.5,n:0,err:null,cache:new Map(),old:{}};
class PGS extends PG{
  constructor(w,h,ox,oy,S){super(1,1,ox||0,oy||0);this.w=w;this.h=h;this.S=S;this.W=w*S;this.H=h*S;this.A=new Array(this.W*this.H).fill(0);this.a=this.A;}
  raw(X,Y,k){if(X>=0&&Y>=0&&X<this.W&&Y<this.H)this.A[Y*this.W+X]=k||0;}
  s(x,y,k){const S=this.S,fx=x-Math.floor(x),fy=y-Math.floor(y),n=fx||fy?Math.max(1,Math.round(S/2)):S,X=Math.round((x+this.ox)*S),Y=Math.round((y+this.oy)*S);for(let j=0;j<n;j++)for(let i=0;i<n;i++)this.raw(X+i,Y+j,k);return this;}
  g(x,y){x+=this.ox;y+=this.oy;return(x<0||y<0||x>=this.w||y>=this.h)?0:this.A[Math.floor(y*this.S)*this.W+Math.floor(x*this.S)];}
  rect(x,y,w,h,k){const S=this.S,X0=Math.round((x+this.ox)*S),Y0=Math.round((y+this.oy)*S),X1=Math.round((x+w+this.ox)*S),Y1=Math.round((y+h+this.oy)*S);for(let j=Y0;j<Y1;j++)for(let i=X0;i<X1;i++)this.raw(i,j,k);return this;}
  ell(cx,cy,rx,ry,k){const S=this.S;cx=(cx+this.ox)*S;cy=(cy+this.oy)*S;rx*=S;ry*=S;for(let y=Math.floor(cy-ry-1);y<=Math.ceil(cy+ry+1);y++)for(let x=Math.floor(cx-rx-1);x<=Math.ceil(cx+rx+1);x++){const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1)this.raw(x,y,k);}return this;}
  poly(P0,k){const S=this.S,ox=this.ox,oy=this.oy,P=P0.map(p=>[(p[0]+ox)*S,(p[1]+oy)*S]);let y0=1e9,y1=-1e9;P.forEach(p=>{y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);});
    for(let y=Math.floor(y0);y<=Math.ceil(y1);y++){const yc=y+.5,xs=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if((a[1]<=yc&&b[1]>yc)||(b[1]<=yc&&a[1]>yc))xs.push(a[0]+(yc-a[1])/(b[1]-a[1])*(b[0]-a[0]));}
      xs.sort((p,q)=>p-q);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.round(xs[i]);x<Math.round(xs[i+1]);x++)this.raw(x,y,k);}return this;}
  line(x0,y0,x1,y1,k,t){t=t||1;const S=this.S,ox=this.ox,oy=this.oy,n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1)*2*S,r=(t<=1?.5:t/2+.15)*S;
    for(let i=0;i<=n;i++){const x=(x0+(x1-x0)*i/n+.5+ox)*S,y=(y0+(y1-y0)*i/n+.5+oy)*S;for(let Y=Math.floor(y-r);Y<=Math.ceil(y+r);Y++)for(let X=Math.floor(x-r);X<=Math.ceil(x+r);X++){const dx=X+.5-x,dy=Y+.5-y;if(dx*dx+dy*dy<=r*r)this.raw(X,Y,k);}}return this;}
}
// bsh (art3.js) on a fine grid: the same light rule (how deep a pixel sits along the diagonal of its own shape), run lengths in one pass each way
{const bsh0=bsh;bsh=function(g,ops,K,o){if(!(g instanceof PGS))return bsh0.apply(this,arguments);o=o||{};const S=g.S,t=new PGS(g.w,g.h,0,0,S)/* as bsh: the shape is drawn unshifted (what falls left of or above the art's own origin is cut, as it always was) and copied to the grid's origin */,cap=(o.cap||12)*S,bias=o.bias||0;ops.forEach(p=>bop(t,p));
  const A=t.A,W=t.W,H=t.H,N=W*H,U=new Uint16Array(N),D=new Uint16Array(N),OX=Math.round(g.ox*S),OY=Math.round(g.oy*S);
  for(let y=1;y<H;y++)for(let x=1;x<W;x++){const i=y*W+x;if(A[i]&&A[i-W-1]){const v=U[i-W-1]+1;U[i]=v<cap?v:cap;}}
  for(let y=H-2;y>=0;y--)for(let x=W-2;x>=0;x--){const i=y*W+x;if(A[i]&&A[i+W+1]){const v=D[i+W+1]+1;D[i]=v<cap?v:cap;}}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!A[i])continue;const s=(U[i]+.5)/(U[i]+D[i]+1)+bias;g.raw(x+OX,y+OY,s<.2?K[0]:s<.6?K[1]:s<.84?K[2]:K[3]);}return g;};}
// the glow, as wide in art pixels as it always was
function m63Glow(c,W,H,col,R){const x=c.getContext('2d'),im=x.getImageData(0,0,W,H),d=im.data,N=W*H,D=new Uint8Array(N);R=Math.max(3,Math.min(40,Math.round(R)));
  for(let i=0;i<N;i++)D[i]=d[i*4+3]>=200?0:255;
  for(let y=0;y<H;y++)for(let xx=0;xx<W;xx++){const i=y*W+xx;let v=D[i];if(!v)continue;if(xx>0&&D[i-1]+1<v)v=D[i-1]+1;if(y>0){if(D[i-W]+1<v)v=D[i-W]+1;if(xx>0&&D[i-W-1]+1<v)v=D[i-W-1]+1;if(xx<W-1&&D[i-W+1]+1<v)v=D[i-W+1]+1;}D[i]=v;}
  for(let y=H-1;y>=0;y--)for(let xx=W-1;xx>=0;xx--){const i=y*W+xx;let v=D[i];if(!v)continue;if(xx<W-1&&D[i+1]+1<v)v=D[i+1]+1;if(y<H-1){if(D[i+W]+1<v)v=D[i+W]+1;if(xx<W-1&&D[i+W+1]+1<v)v=D[i+W+1]+1;if(xx>0&&D[i+W-1]+1<v)v=D[i+W-1]+1;}D[i]=v;}
  const a1=R/3,a2=R*2/3;for(let i=0;i<N;i++){const v=D[i];if(!v||v>R||d[i*4+3])continue;const j=i*4;d[j]=col[0];d[j+1]=col[1];d[j+2]=col[2];d[j+3]=v<=a1?120:v<=a2?70:34;}
  x.putImageData(im,0,0);}
// one foe for the stage: null where the old path should draw it
function m63Battle(art,f){if(typeof fs11Spec!=='function'||typeof PG==='undefined'||!MART[art])return null;const sp=fs11Spec(art);if(!sp)return null;
  const cvb=document.getElementById('bcv'),K=cvb&&cvb._ss>2?cvb._ss:2,HK=typeof BL!=='undefined'&&BL?BL.H:0,T=fs11Scale(art);let apx=Math.max(1,Math.round(T*K-.01));
  if(HK){const room=HK-2-FS11.top-(sp.fly?FS11.hov:0);while(apx>1&&(sp.H-sp.T)*apx/K>room)apx--;}
  if(apx<M63.min||apx>M63.max)return null;
  const key=monFrameKey(art,f)+'|'+apx+'|'+K+'|'+HK;let o=M63.cache.get(key);if(o)return o;
  const g=new PGS(sp.W,sp.H,sp.P,sp.T,apx),d=fs11Draw(g,art,f),q=apx/2,t0=monTex(art);
  const tex=t0?function(v,x,y,c,m,u,dd,l,r,t){return t0(v,(x/q)|0,(y/q)|0,c,m,(u/q)|0,(dd/q)|0,(l/q)|0,(r/q)|0,t);}:null;
  const src=paintHD({w:g.W,h:g.H,a:g.A,ox:0,oy:0},d.pal,{flat:d.o.flat||'',rim:d.o.rim,tex,k1:1});
  if(d.o.glow)m63Glow(src,g.W,g.H,hx(d.o.glow),M63.glow*apx);
  const s=apx/K;o=hdCv(sp.W*s,sp.H*s,K);const x=o.getContext('2d');x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=false;let drop=0;if(!sp.fly){try{const dd=src.getContext('2d').getImageData(0,g.H-apx,g.W,apx).data;out:for(let r=apx-1;r>=0;r--){for(let i=0;i<g.W;i++)if(dd[(r*g.W+i)*4+3]>=100)break out;drop++;}}catch(e){drop=0;}}/* a round foot on the fine grid can end a little above the last art row: stand it on the line (under one art pixel) */
  (x._hdDI||x.drawImage).call(x,src,0,drop);x.setTransform(K,0,0,K,0,0);
  o._s11=sp;o._s11s=s;o._m63=apx;try{if(!(f&&(f.t==='atk'||f.t==='hit'||f.i))&&bigArtOn(art))BART.set(o,art);}catch(e){}
  if(M63.cache.size>240)M63.cache.clear();M63.cache.set(key,o);M63.n++;return o;}
{const mc0=monCanvas;monCanvas=function(art,f){if(M63.on&&typeof FS11!=='undefined'&&FS11.on){try{const o=m63Battle(art,f);if(o)return o;}catch(e){M63.err=String(e&&e.message||e);}}return mc0.apply(this,arguments);};}
// A foe's stage canvas is kept by spriteOf (imgOf 'bm:...') from the first time it is asked for. Since 0.22.60 the size rule looks at the
// stage's height (a tall boss must not poke above it), and the first ask can come while the battle is still being laid out and the stage is
// short: the boss was sized for that and stayed small for the whole fight (the owner: Varroth "looks way too small in battle"), while its
// second idle frame, asked for later, had the right size. So when the stage's height or the layer's density changes, the kept foe canvases go.
HOOK.before('battleFrame','mon63','foe canvases follow the stage height',function(){try{const cvb=document.getElementById('bcv'),k=(typeof BL!=='undefined'&&BL?BL.H:0)+'|'+(cvb&&cvb._ss||0);
  if(M63.hk!==k){M63.hk=k;Object.keys(IMG).forEach(q=>{if(q.indexOf('bm:')===0)delete IMG[q];});M63.flush=(M63.flush||0)+1;}}catch(e){M63.err=String(e&&e.message||e);}});
// ---------- reworked drawings ----------
M63.old.drake=MART.drake;
MART.cinderking=function(g,f){const F=mfr(f),B=F.b?1:0,sl='abcd',fe='efgh';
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
    bsh(g,[['t',[[8,27],[3,34],[7,40]],6,5.4]],sl);
    bsh(g,[['p',[[3.5,38.5],[15.5,37.5],[17.5,42.5],[16.5,46],[4.5,47],[3,43.5]]]],sl);                         // back of the fist
    for(let i=0;i<4;i++)bsh(g,[['r',4.2+i*3.2,45.2-i*.2,2.9,4.2],['e',5.65+i*3.2,49.2-i*.2,1.45,1.3]],sl);       // four curled fingers, knuckle to tip
    bsh(g,[['t',[[16.5,40],[14,43.2],[9.5,43.8]],1.9,1.5]],sl);                                                // the thumb across them
    g.path([[5,40],[8.5,41.5],[7.5,43]],'x');g.path([[11,39],[12.5,41.5]],'x');g.px([[6,41],[12,40]],'y');
    [[5,38.5],[8.5,37.5],[12,37.5],[15,39]].forEach(p=>bsh(g,[['k',p[0],p[1]+1.5,p[0]-.5,p[1]-1.5,2.4]],fe));  // knuckle studs
    // the right arm raised higher, the maul tipped forward ready to fall
    bsh(g,[['t',[[51,20],[57,15],[55.5,9]],5,4.4]],sl);
    bsh(g,[['p',[[52.5,33],[56.5,32.5],[53,2],[49,2.5]]]],fe);
    bsh(g,[['p',[[39,2],[57.5,.5],[59,11],[41,13]]]],fe);g.line(40.5,7.5,58,6,'x');g.line(41.5,12,59,10.5,'f');g.px([[44,3],[49,2.5],[54,2]],'h');g.px([[45,8.5],[50,8],[55,7.5]],'h');
    g.path([[43,2],[45,5]],'x');g.path([[56,1],[55,4]],'x');
    bsh(g,[['e',54.6,8.6,4.4,3.6]],sl);for(let i=0;i<4;i++)bsh(g,[['e',52.6-i*.12,13.6+i*2.2,3.1,1.25]],sl);   // the hand closed round the haft, four fingers
    g.px([[51,14.6],[51,16.8],[51,19]],'d');
    // the head: lowered between the shoulders, a helm with slanted ember eyes, a grille of teeth, a taller crown
    bsh(g,[['p',[[22.5,8],[36.5,7],[37.5,15.5],[34,21],[26,21],[22,16]]]],fe);
    g.poly([[24.5,10],[35.5,9.5],[35.5,13],[24.5,13]],'K');g.poly([[25.5,10.2],[29,11.4],[29,12.8],[25.5,12.2]],B?'y':'x');g.poly([[34.5,10],[31,11.4],[31,12.8],[34.5,12.2]],B?'y':'x');
    g.line(22.5,9,37,8.2,'e');g.line(25,17,35,17,'f');for(let x=26;x<=34;x+=2){g.s(x,18,'K');g.s(x,18.5,'K');}g.line(29.5,13.5,29.5,16,'f');
    bsh(g,[['k',24,7,20.5,1,4.6],['k',27.5,6.6,26.5,0,4.6],['k',31.5,6.3,32.5,0,4.6],['k',35.5,6.2,39,1,4.6]],fe);
    g.line(22.5,7,36.5,6,'x');g.px([[20.5,1+B],[26.5,.5+B],[32.5,.5+B],[39,1+B]],'y');g.ell(29.5,6.4,1.2,1.2,'y');
    // embers
    g.px(B?[[4,12],[57,42],[2,36],[44,52],[20,4]]:[[3,14],[58,44],[1,38],[46,50],[19,6]],'x');g.px([[1,30],[59,30]],'y');
    return {pal:Object.assign({},bT4(sl,'#5a4640',{cool:'#2a1020'}),bT4(fe,'#7a8094'),{x:'#ff7a1e',y:'#ffd860',W:'#fff4c8',K:'#0e0608',D:'#1a0e0c'}),flat:'xyWK',glow:'#ff7a2a',rim:'#1a0a08'};};
MEXTRA.cinderking=function(){};MEXTRA.thornwarden=function(){};/* the old gilding and berries were placed for the old poses */
MART.thornwarden=function(g,f){const F=mfr(f),B=F.b?1:0,sw=B?1:0;const bk='abcd',lf='efgh',th='ijkl';
    g.ell(30,57.5,26,2.4,'D');
    // root legs: a stride, the near root stepping forward, toes gripping the ground
    bsh(g,[['t',[[22,36],[17,45],[12,54]],6.5,5.4],['t',[[14,52],[7,55],[1,57.5]],2.6,.9],['t',[[12,54],[8,57.5]],2,.9],['t',[[15,55],[22,57.5]],2,.9]],bk);
    bsh(g,[['t',[[38,36],[43,46],[47,54]],6.5,5.4],['t',[[45,52],[53,55],[59,57.5]],2.6,.9],['t',[[47,54],[51,57.5]],2,.9],['t',[[44,55],[37,57.5]],2,.9]],bk);
    [[18,40,15,50],[42,40,45,50]].forEach(q=>g.line(q[0],q[1],q[2],q[3],'c'));g.px([[16,44.5],[44.5,45]],'d');
    // trunk: a broad hunched mass leaning in
    bsh(g,[['p',[[9,21],[15,12],[43,11.5],[50,19],[46,34],[40,44],[20,44],[13,34]]],['e',29.5,30,16,13]],bk,{cap:14});
    [[17,22,15.5,40],[22.5,16,20.5,42],[36.5,15.5,38.5,42],[41.5,21,43.5,38]].forEach(q=>g.line(q[0],q[1],q[2],q[3],'c'));
    [[25.5,24,21.5,34],[33.5,22,35.5,32],[29.5,35,28.5,42],[13.5,30,15.5,36],[45.5,28,44.5,34],[19,26,18,31],[40,25,41,30]].forEach(q=>g.line(q[0],q[1],q[2],q[3],'d'));
    g.ell(20.5,37,2.4,3.4,'d');g.ell(20.5,37,1.4,2.2,'K');g.ell(39.5,36,2,3,'d');g.ell(39.5,36,1,2,'K');g.ell(20,36.2,.6,.6,'c');
    // moss and small leaves over the shoulders
    bsh(g,[['e',19.5,15,9,4],['e',37.5,14,8,3.4],['e',12.5,22,4,3],['e',46.5,21,4,3]],lf);
    g.px([[11.5,24],[12.5,26],[46.5,23.5],[45.5,25.5],[23.5,19],[33.5,18],[15,13.5],[41,12.5],[27,16.5]],'g');
    // glowing sap: a crack down the chest into a heart knot
    g.path([[29.5,24],[27.5,28],[30.5,32],[28.5,37]],'x',1);g.path([[29.5,24],[32.5,27]],'x');g.path([[27.5,28],[23.5,30]],'x');g.path([[30.5,36],[33,39.5]],'x');
    g.ell(29.5,33,4,4,'c');g.ell(29.5,33,3,3,'x');g.ell(29.5,33,1.8,1.8,'y');g.ell(28.9,32.4,.7,.7,'W');
    g.px([[28.5,39],[28.5,41],[21.5,40],[39.5,38],[33.5,41]],'x');
    // the near arm reaches out and down: an open hand of three root fingers, thorn tipped
    bsh(g,[['t',[[13,19],[5.5,27],[4,36],[7,42]],5.6,4.4]],bk);g.line(7,24,4.5,35,'c');g.line(6.5,37,7,41,'d');
    bsh(g,[['p',[[3,40],[11,39.5],[13,44],[11,48],[4,48],[2,44]]]],bk);                                         // palm
    [[[3.5,46],[1.5,50],[2.5,54]],[[7,47.5],[6.5,52],[8.5,55.5]],[[11,46.5],[13,50.5],[12.5,54.5]]].forEach(P=>{bsh(g,[['t',P,1.9,1.1]],bk);const e=P[2];bsh(g,[['k',e[0],e[1],e[0]+(e[0]<6?.8:e[0]>10?-.4:.9),e[1]+3,2]],th);});
    bsh(g,[['t',[[12.5,42],[15.5,43],[16.5,46]],1.7,1]],bk);bsh(g,[['k',16.5,46,17,48.6,1.8]],th);              // thumb
    [[2.5,41.5,-.5,38.5],[9,39.6,10.5,36]].forEach(q=>bsh(g,[['k',q[0],q[1],q[2],q[3],2.6]],th));g.px([[5,43],[8.5,44.5]],'d');
    // the far arm lifted high: a knotted club of root, set with thorns
    bsh(g,[['t',[[46.5,18],[54.5,22],[57,14.5],[54.5,9]],5.5,4.6]],bk);g.line(53.5,21.5,56,15,'c');
    bsh(g,[['e',53.5,7.5,6.4,5.6]],bk);bsh(g,[['e',57.2,11.6,2.9,2.6]],bk);bsh(g,[['e',49.6,5.4,2.6,2.4]],bk);
    g.path([[50,8.5],[53,6],[56.5,7]],'c');g.path([[51.5,10.5],[55,10]],'d');g.ell(53.4,7.6,1.1,1.3,'K');
    [[50.5,3.6,47,.6],[54.5,2.4,55.5,-.6],[58.5,5.5,60,2.5],[59.4,10.5,60,13.5],[48,8,44.6,7]].forEach(q=>bsh(g,[['k',q[0],q[1],q[2],q[3],2.8]],th));
    // shoulder thorns
    bsh(g,[['k',16.5,15,9.5,5,5]],th);bsh(g,[['k',23.5,12,19.5,3,4.5]],th);bsh(g,[['k',35.5,12,39.5,3,4.5]],th);bsh(g,[['k',42.5,14.5,48.5,7.5,4.5]],th);
    // head: a low scowling bark mask, heavy brow, slanted ember eyes, a maw of thorn teeth
    bsh(g,[['e',29.5,19,9,7.4],['r',21.5,22,16,4.4]],bk);
    g.poly([[21.5,15.4],[29.5,17],[37.5,15.4],[37.5,17],[29.5,18.6],[21.5,17]],'c');g.poly([[22.5,14.4],[27.5,15.6],[27.5,16.2],[22.5,15.2]],'d');g.poly([[36.5,14.4],[31.5,15.6],[31.5,16.2],[36.5,15.2]],'d');
    g.poly([[23.5,17.6],[27.5,18.6],[27.5,20.6],[23.5,20]],'K');g.poly([[35.5,17.6],[31.5,18.6],[31.5,20.6],[35.5,20]],'K');
    g.poly([[24.2,18.4],[27,19.1],[27,20.2],[24.2,19.6]],'x');g.poly([[34.8,18.4],[32,19.1],[32,20.2],[34.8,19.6]],'x');g.s(25,19,'y');g.s(33.5,19,'y');
    g.poly([[24.5,22.6],[34.5,22.6],[35.5,24],[34,26.6],[25,26.6],[23.5,24]],'K');
    for(let x=24.8;x<34;x+=1.6)g.poly([[x,22.6],[x+1.3,22.6],[x+.65,24.6]],'i');for(let x=25.6;x<33.6;x+=1.6)g.poly([[x,26.6],[x+1.3,26.6],[x+.65,24.9]],'j');
    g.path([[26.5,27],[24.5,32]],'g',1);g.path([[32.5,27],[34.5,33]],'g',1);
    // the bramble crown, roses at the tips
    [[[23.5,12],[17.5,8],[12.5+sw,3.5]],[[26.5,11],[22.5,6],[20.5+sw,2.5]],[[29.5,10],[29.5,5],[30.5+sw,2.2]],[[32.5,11],[37.5,6],[39.5-sw,2.5]],[[35.5,12],[42.5,8],[46.5-sw,4]],[[20.5,13],[13.5,12],[7.5+sw,8]]].forEach(P=>{
      bsh(g,[['t',P,2.2,.9]],bk);const e=P[2];g.ell(e[0],e[1],2,1.8,'r');g.ell(e[0]-.3,e[1]-.3,.9,.8,'q');g.s(e[0],e[1],'y');});
    bsh(g,[['e',29.5,11,8,2.4]],lf);
    [[16.5,7],[23.5,5],[36.5,5],[43.5,9],[11.5,11],[26,8.5],[34,8.5]].forEach(p=>bsh(g,[['k',p[0],p[1],p[0]+(p[0]<30?-1.2:1.2),p[1]-1.6,1.6]],th));
    return {pal:Object.assign({},bT4(bk,'#6a4a2c'),bT4(lf,'#5f9440'),bT4(th,'#d8c698'),{x:'#ffb22e',y:'#fff0b0',W:'#ffffff',r:'#e8506e',q:'#ff9ab0',g:'#7fae4e',D:'#160d08',K:'#0c0604'}),flat:'xyWrqKg',rim:'#1a0e08'};};
MART.drake=function(g,f){const o=M63.old.drake(g,f),hy=3,X=x=>Math.round((28+(x-28)*.86)*10)/10;
    for(let x=37;x<=50;x+=2){g.poly([[X(x),10.6+hy],[X(x)+1.1,10.6+hy],[X(x)+.55,12.6+hy]],'W');}                 // a full row of fangs
    for(let x=38.5;x<=48;x+=2.4){const yy=13.2+hy+(x-38.5)*.26;g.poly([[X(x),yy+1.2],[X(x)+1.1,yy+1.2],[X(x)+.55,yy-.6]],'W');}
    g.ell(X(36.2),6.2+hy,1.9,1.5,'x');g.ell(X(36.6),6.3+hy,.7,1.3,'K');g.s(X(35.4),5.6+hy,'y');                    // the eye: a slit pupil
    g.line(X(32),3.6+hy,X(39),3.4+hy,'d');g.s(X(51.5),7.6+hy,'K');g.s(X(52),7.9+hy,'K');                            // brow ridge, nostril
    [[4,41,2.5,35],[5.5,40,6.5,36.5],[6,41,5.5,32.5],[7,41.5,9,38]].forEach(q=>g.line(q[0],q[1],q[2],q[3],'g'));   // rays in the tail fin
    [[9,50.5],[13,54],[19,55.5],[25,54.8],[31,52.6],[36,49.5],[40,44.5],[42,39],[40.5,33],[36.5,28.5],[31,25]].forEach((p,i)=>{g.s(p[0],p[1],'a');g.s(p[0]+.5,p[1]+.5,'d');});   // highlights on the scale rows
    return o;};
try{window.__M63=M63;}catch(e){}
