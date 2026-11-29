// ===== hero65.js (v0.22.65, in progress): the new hero painter. NOT wired into the game yet =====
// The owner approved new wayfarer designs as mock-ups (tools/sprproto: heroes.py, knights.py, front.py; docs/sprites63.md has their rules: keep
// the current proportions, every wayfarer an individual, the element obvious on the gear, three quarter heads with a real profile).
// This file is the first piece of building them in the game: the part painter those mock-ups were drawn with (tools/sprproto/px.py), in JS.
// A figure is a list of parts drawn at the sprite's real resolution (80x112 for a battle sprite); each part is shaded on its own (a lit band
// on the upper left, a shadow band on the lower right, the bands as wide as the part is thick there), parts drawn later cast a shadow on what
// is under them, every material has a five step ramp whose shadows drift to violet and lights to warm yellow, and the line art is the
// darkest tone of the part it outlines instead of black.
// Still to build (nothing below draws a wayfarer yet): the rig that makes a figure from a wayfarer's look (body, class stance, each hat, hair,
// weapon, shield and cape), the poses (swing, thrust, smash, shoot, cast, pray, guard, cheer, hit, down), the walkers (three views, walk
// frames), and the switch that sends heroCanvas / walkerCanvas here.
const H65={on:false,err:null};
function h65Hsv(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;if(d){if(mx===r)h=((g-b)/d)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h/=6;if(h<0)h+=1;}return [h,mx?d/mx:0,mx];}
function h65Rgb(h,s,v){const i=Math.floor(h*6),f=h*6-i,p=v*(1-s),q=v*(1-f*s),t=v*(1-(1-f)*s);const m=[[v,t,p],[q,v,p],[p,v,t],[p,q,v],[t,p,v],[v,p,q]][((i%6)+6)%6];return m.map(c=>Math.round(c*255));}
const H65CON={cloth:1,metal:1.45,skin:.8,hair:1.1,leather:.9,glow:.5,wood:.9,bone:.9};
// five tones, dark to light: shadows drift toward blue violet (.72), lights toward warm yellow (.13)
function h65Ramp(base,kind){kind=kind||'cloth';const c=hx(base),q=h65Hsv(c[0],c[1],c[2]),con=H65CON[kind]||1,out=[];
  [[-.52,.16,.10],[-.30,.10,.06],[0,0,0],[.17,-.12,-.03],[.36,-.34,-.06]].forEach((k,i)=>{const dv=k[0]*con,tgt=dv<0?.72:.13;let d=((tgt-q[0]+.5)%1+1)%1-.5;const hh=((q[0]+d*Math.abs(k[2])*2.2)%1+1)%1;
    let vv=Math.max(0,Math.min(1,q[2]+dv*(dv<0?1:(1-q[2])*1.9+.25))),ss=Math.max(0,Math.min(1,q[1]+k[1]*(kind!=='metal'?1.2:.6)));if(kind==='metal'&&i===4){ss*=.35;vv=Math.min(1,vv+.12);}
    out.push(h65Rgb(hh,ss,vv));});return out;}
function h65Dark(c,f,t){f=f==null?.5:f;t=t==null?.35:t;const T=[40,18,60];return [0,1,2].map(i=>Math.floor(c[i]*f*(1-t)+T[i]*t));}
class Fig65{
  constructor(W,H,sc){this.W=W;this.H=H;this.sc=sc||1;this.part=new Int16Array(W*H);this.parts=[null];this.mats={};this.over=[];}
  mat(name,base,kind){this.mats[name]={r:h65Ramp(base,kind),kind:kind||'cloth'};return name;}
  _new(mat,o){o=o||{};if(o.pid)return o.pid;this.parts.push({mat,flat:!!o.flat,bias:o.bias||0,noline:!!o.noline,soft:!!o.soft});return this.parts.length-1;}
  poly(P0,mat,o){const k=this.sc,W=this.W,H=this.H,pid=this._new(mat,o),P=P0.map(p=>[p[0]*k,p[1]*k]);let y0=1e9,y1=-1e9;P.forEach(p=>{if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];});
    for(let y=Math.max(0,Math.floor(y0));y<=Math.min(H-1,Math.ceil(y1));y++){const yc=y+.5,xs=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if((a[1]<=yc&&b[1]>yc)||(b[1]<=yc&&a[1]>yc))xs.push(a[0]+(yc-a[1])/(b[1]-a[1])*(b[0]-a[0]));}
      xs.sort((p,q)=>p-q);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.max(0,Math.round(xs[i]));x<Math.min(W,Math.round(xs[i+1])+1);x++)this.part[y*W+x]=pid;}
    return pid;}
  ell(cx,cy,rx,ry,mat,o){const k=this.sc,W=this.W,H=this.H,pid=this._new(mat,o);cx*=k;cy*=k;rx*=k;ry*=k;
    for(let y=Math.max(0,Math.floor(cy-ry));y<=Math.min(H-1,Math.ceil(cy+ry));y++)for(let x=Math.max(0,Math.floor(cx-rx));x<=Math.min(W-1,Math.ceil(cx+rx));x++){const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1)this.part[y*W+x]=pid;}
    return pid;}
  limb(pts,radii,mat,o){const k=this.sc,W=this.W,H=this.H,pid=this._new(mat,o);
    for(let i=0;i<pts.length-1;i++){const x0=pts[i][0]*k,y0=pts[i][1]*k,x1=pts[i+1][0]*k,y1=pts[i+1][1]*k,r0=radii[i]*k,r1=radii[i+1]*k,L=Math.hypot(x1-x0,y1-y0)||1e-6,R=Math.max(r0,r1)+1,ux=(x1-x0)/L,uy=(y1-y0)/L;
      for(let y=Math.max(0,Math.floor(Math.min(y0,y1)-R));y<=Math.min(H-1,Math.ceil(Math.max(y0,y1)+R));y++)for(let x=Math.max(0,Math.floor(Math.min(x0,x1)-R));x<=Math.min(W-1,Math.ceil(Math.max(x0,x1)+R));x++){
        const px=x+.5-x0,py=y+.5-y0,t=Math.max(0,Math.min(1,(px*ux+py*uy)/L)),dx=px-ux*L*t,dy=py-uy*L*t,r=Math.max(.6,r0+(r1-r0)*t);if(dx*dx+dy*dy<=r*r)this.part[y*W+x]=pid;}}
    return pid;}
  rect(x,y,w,h,mat,o){const q=1/this.sc;return this.poly([[x,y],[x+w-q,y],[x+w-q,y+h-q],[x,y+h-q]],mat,o);}
  px(x,y,c){this.over.push([Math.round(x*this.sc),Math.round(y*this.sc),c]);}
  line(x0,y0,x1,y1,c){const k=this.sc,n=Math.floor(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*k)+1;for(let j=0;j<=n;j++){const t=j/Math.max(1,n);this.over.push([Math.round((x0+(x1-x0)*t)*k),Math.round((y0+(y1-y0)*t)*k),c]);}}
  tone(mat,i){return this.mats[mat].r[i];}
  // run of the own part from each pixel along (dx,dy), capped at 23
  _run(dx,dy){const W=this.W,H=this.H,P=this.part,D=new Uint8Array(W*H),xs=dx>0?W-1:0,xe=dx>0?-1:W,xi=dx>0?-1:1,ys=dy>0?H-1:0,ye=dy>0?-1:H,yi=dy>0?-1:1;
    for(let y=ys;y!==ye;y+=yi)for(let x=xs;x!==xe;x+=xi){const i=y*W+x,p=P[i];if(!p)continue;const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=ny*W+nx;if(P[j]===p){const v=D[j]+1;D[i]=v<23?v:23;}}
    return D;}
  render(){const W=this.W,H=this.H,N=W*H,P=this.part,parts=this.parts,mats=this.mats,tone=new Int8Array(N).fill(2),dTL=this._run(-1,-1),dBR=this._run(1,1),dT=this._run(0,-1);
    // each part's box, for the big form
    const box=parts.map(()=>[1e9,1e9,-1,-1]);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=P[y*W+x];if(!p)continue;const b=box[p];if(x<b[0])b[0]=x;if(y<b[1])b[1]=y;if(x>b[2])b[2]=x;if(y>b[3])b[3]=y;}
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,pid=P[i];if(!pid)continue;const p=parts[pid],kind=mats[p.mat].kind;if(p.flat){tone[i]=2+p.bias;continue;}
      const tl=dTL[i],br=dBR[i],th=tl+br+1;let t=2;
      if(br<Math.max(1,Math.round(th*.30)))t=1;if(th>=7&&br<Math.max(1,Math.round(th*.12)))t=0;
      if(tl<Math.max(1,Math.round(th*.22)))t=3;if(tl<=0&&th>=9&&dT[i]<=1)t=kind==='metal'?4:3;if(kind==='metal'&&tl===1&&th>=6)t=4;
      const b=box[pid],bw=b[2]-b[0]+1,bh=b[3]-b[1]+1;if(bw>=10&&bh>=10&&t>0&&((x-b[0])/bw+(y-b[1])/bh)/2>.72)t--;
      if(p.soft)t=Math.max(1,Math.min(3,t));tone[i]=Math.max(0,Math.min(4,t+p.bias));}
    // cast shadow: a part drawn later, sitting up and to the left within two pixels, darkens what is under it
    [[1,1],[1,2],[2,2],[0,1]].forEach(o=>{const dx=o[0],dy=o[1],hard=(dx===1&&dy===1)||(dx===0&&dy===1);for(let y=dy;y<H;y++)for(let x=dx;x<W;x++){const i=y*W+x,p=P[i];if(!p||parts[p].flat)continue;const q=P[(y-dy)*W+x-dx];if(q>p){if(hard){if(tone[i]>1)tone[i]=1;}else if(tone[i]>1)tone[i]--;}}});
    const id=new ImageData(W,H),d=id.data,put=(i,c)=>{const j=i*4;d[j]=c[0];d[j+1]=c[1];d[j+2]=c[2];d[j+3]=255;};
    for(let i=0;i<N;i++){const p=P[i];if(p)put(i,mats[parts[p].mat].r[tone[i]]);}
    // line art: where a part meets one drawn later, its own deep tone; the outer edge darker on the shadow side than on the lit side
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,p=P[i];if(!p)continue;const r=mats[parts[p].mat].r,L=x>0?P[i-1]:0,R=x<W-1?P[i+1]:0,U=y>0?P[i-W]:0,D=y<H-1?P[i+W]:0;
      if(L>p||R>p||U>p||D>p)put(i,h65Dark(r[0],.8,.25));
      if((!L||!R||!U||!D)&&!parts[p].noline){if(mats[parts[p].mat].kind==='glow')put(i,r[1]);else put(i,(!L||!U)?h65Dark(r[0],.85,.3):h65Dark(r[0],.55,.45));}}
    this.over.forEach(o=>{const x=o[0],y=o[1];if(x>=0&&y>=0&&x<W&&y<H){if(o[2])put(y*W+x,o[2]);else d[(y*W+x)*4+3]=0;}});
    const cv=mkCv(W,H);cv.getContext('2d').putImageData(id,0,0);return cv;}
}
// ---------- the rig: a figure from a wayfarer's look (battle view: three quarter, facing right; 80x112 at scale 1) ----------
const H65EL={fire:'#ff8a3a',water:'#4aa8ff',ice:'#bfe6ff',lightning:'#ffe14a',earth:'#f2b84a',wind:'#8ad0a0',light:'#fff0a0',shadow:'#b48aff'};
function h65Boot(f,x,y,mat,L,h,o){L=L||11;h=h||5;return f.poly([[x-3,y-h],[x+3,y-h],[x+L-3,y-2],[x+L-2,y],[x-3,y]],mat,o);}
// three quarter head: skull, a jaw that comes forward to a chin, a small nose, one clear eye with a lid, an ear
function h65Face(f,cx,cy,sk,eye,o){o=o||{};const rx=o.rx||11,ry=o.ry||10.5,pid=f.ell(cx-.5,cy-.5,rx,ry,sk,{soft:true});
  f.poly([[cx,cy+3],[cx+rx,cy+1],[cx+rx+.6,cy+6],[cx+rx-2.5,cy+ry+1.5],[cx+3,cy+ry+2],[cx-3,cy+ry-1]],sk,{pid});f.poly([[cx+rx-1.5,cy-1],[cx+rx+2.2,cy+3.4],[cx+rx-1,cy+4.4]],sk,{pid});
  const r=f.mats[sk].r,ex=cx+5,ey=cy-1,lid=h65Dark(r[1],.6,.2),mo=h65Dark(r[1],.7,.15);
  for(let dy=0;dy<3;dy++){f.px(ex,ey+dy,eye);f.px(ex+1,ey+dy,eye);}f.px(ex+2,ey+1,[250,250,255]);f.px(ex+2,ey+2,[250,250,255]);f.px(ex,ey,[255,255,255]);
  for(let dx=-1;dx<3;dx++)f.px(ex+dx,ey-1,lid);f.px(cx+rx-3,cy+7,mo);f.px(cx+rx-4,cy+7,mo);f.px(cx+rx-5,cy+7,r[1]);f.px(cx+rx-1,cy+5,r[1]);f.px(cx+rx-2,cy+5,r[1]);
  [[-4,0],[-5,1],[-5,2],[-4,3],[-3,2]].forEach(q=>f.px(cx+q[0],cy+1+q[1],r[1]));f.px(cx-4,cy+2,r[3]);f.px(cx-4,cy+3,r[3]);
  if(o.brow)for(let dx=-1;dx<4;dx++)f.px(ex+dx,ey-3,o.brow);}
function h65Emblem(f,el,x,y,tb,ac,gd){ // on a shield, centred near (x,y)
  if(el==='earth'){f.poly([[x-7,y+6],[x,y-10],[x+4,y-2],[x+6,y-6],[x+9,y+6],[x+2,y+16]],f.mat('rock','#8a6a44','bone'));f.poly([[x-2,y-4],[x,y-10],[x+2,y-5]],ac,{flat:true});}
  else if(el==='fire')f.poly([[x,y-12],[x+5,y-4],[x+3,y],[x+7,y+4],[x+2,y+14],[x-4,y+6],[x-2,y],[x-4,y-4]],ac,{flat:true});
  else if(el==='ice'||el==='light')f.poly([[x,y-12],[x+2,y-4],[x+8,y-2],[x+2,y+1],[x,y+12],[x-2,y+1],[x-7,y-1],[x-2,y-4]],ac,{flat:true});
  else if(el==='shadow'){f.ell(x+.5,y,6,7,ac,{flat:true});f.ell(x+3,y-2,5,6,tb);}
  else if(el==='lightning')f.poly([[x+2,y-12],[x-5,y+1],[x,y+1],[x-3,y+13],[x+6,y-2],[x+1,y-2]],ac,{flat:true});
  else if(el==='water'){f.poly([[x,y-11],[x+6,y+2],[x,y+9],[x-6,y+2]],ac,{flat:true});f.ell(x,y+3,6,6,ac,{flat:true});}
  else f.poly([[x-8,y-4],[x,y-8],[x+7,y-3],[x+1,y],[x+8,y+5],[x-1,y+9],[x-7,y+4],[x-1,y+1]],ac,{flat:true});}  // wind: a swirl
function h65Knight(id){const t=TPL[id],L=t.look,pal=L.pal||{},el=(t.el&&t.el[0])||'earth',el2=t.el&&t.el[1],big=L.size==='big',f=new Fig65(80,112,1),w=big?1.5:0;
  const st=f.mat('steel',pal.M||'#9fabc0','metal'),sd=f.mat('steeld',pal.N||'#737d94','metal'),tb=f.mat('tab',pal.P||'#c98f2c'),cp=f.mat('cape',pal.Y||pal.Z||shade(pal.P||'#7a3b2a',.7)),gd=f.mat('gold','#e8b53a','metal');
  const le=f.mat('leather','#5b3a26','leather'),dk=f.mat('dark','#2a2233'),ac=f.mat('acc',H65EL[el]||'#f2b84a','glow'),ac2=f.mat('acc2',H65EL[el2||el]||'#f2b84a','glow'),sk=f.mat('skin',L.skin||SKINS[L.sk||0],'skin'),hr=f.mat('hair',pal.H||'#3a2a1a','hair'),qm=f.mat('trim',pal.Q||'#e8b53a');
  const eye=L.eyes?hx(L.eyes):[40,34,60],hat=L.hat||'helm',open=hat==='helm'||hat==='horns',wpn=L.wpn||'sword',glow=[ac];
  // cape
  if((L.back||[]).includes('cape')){if(el==='shadow')f.poly([[32,40],[22,52],[16,74],[12,96],[18,92],[20,100],[26,92],[30,98],[34,70]],cp);else if(el==='light'||el==='wind')f.poly([[32,38],[22,50],[10,70],[6,92],[16,100],[26,96],[32,100],[38,66]],cp);else f.poly([[31,40],[24,56],[20,80],[22,96],[31,92],[36,66],[38,44]],cp);}
  if(open&&(L.hair==='long'||L.hair==='braid'))f.poly([[33,20],[26,36],[20,56],[18,70],[24,64],[26,72],[32,56],[36,36]],hr);
  // the weapon in the rear hand
  if(wpn==='spear'){f.rect(61.4,12,2.6,95,f.mat('wood','#7a5636','wood'));f.poly([[62.6,2],[66.5,9],[64,14],[61,14],[58.5,9]],ac,{flat:true});f.rect(60,14,5.4,2.4,gd);}
  else if(wpn==='mace'){f.rect(17,12,2.6,34,sd);f.ell(18.3,12,5.6,5.6,st);[[-7,0],[7,0],[0,-7],[-5,-5],[5,-5]].forEach(q=>f.poly([[18.3+q[0]*.6,12+q[1]*.6],[18.3+q[0]*1.35-q[1]*.25,12+q[1]*1.35+q[0]*.25],[18.3+q[0]*1.35+q[1]*.25,12+q[1]*1.35-q[0]*.25]],st));f.ell(18.3,12,2,2,ac,{flat:true});
    f.limb([[32,43],[24,42],[18.5,36]],[4.4,4,3.6],sd);f.ell(18.5,35,3.4,3.4,st);}
  else{f.poly([[21,12],[23,9],[25,12],[25,50],[21,50]],st);f.rect(17,50,13,3,gd);f.rect(21.5,53,3,7,le);f.ell(23,61.5,2,2,ac,{flat:true});f.limb([[31,44],[25,50],[23,56]],[4.5,4,3.6],sd);f.ell(23,56,3.4,3.4,st);}
  // legs, torso, belt, tabard
  f.limb([[46+w,68],[50+w,86],[51+w,101]],[5.2+w*.5,4.4+w*.4,3.8+w*.3],sd);h65Boot(f,50+w,107,sd,11+w);
  f.poly([[30-w,41],[50+w,39],[54+w,50],[51+w,65],[32-w,66],[29-w,53]],st);f.poly([[33-w,60],[51+w,59],[52+w,66],[32-w,67]],le);f.poly([[34,66],[50+w,65],[51+w,82],[46,88],[40,86],[34,84]],tb);
  f.limb([[37-w,69],[35-w,86],[34-w,101]],[5.8+w*.5,4.8+w*.4,4.2+w*.3],st);f.ell(35-w,86,4.6+w*.4,4.2,st,{bias:1});h65Boot(f,33-w,107,st,12+w);
  f.ell(47+w,42,6+w*.5,5,st);
  // head
  if(open){h65Face(f,42,26,sk,eye,{brow:f.tone('hair',1)});
    if((L.face||[]).includes('beard'))f.poly([[38,31],[54,30],[55,36],[52,44],[45,47],[40,42],[37,36]],hr);
    f.poly([[29,26],[30,14],[40,10],[51,13],[54,20],[54,23],[40,22],[33,24],[32,30]],st);f.rect(29,20,26,2.4,qm);
    if(hat==='horns'){const hn=f.mat('horn','#d8c8b0','bone');f.poly([[35,18],[28,14],[24,6],[27,0],[29,8],[34,12],[39,15]],hn);f.poly([[47,16],[52,10],[58,6],[60,0],[60,8],[56,14],[51,18]],hn);}else f.rect(47,20,2.6,9,st);
    if(L.hair==='long'||L.hair==='braid')f.poly([[33,24],[31,36],[35,44],[37,32]],hr);}
  else{if(hat==='greathelm'){f.poly([[28,10],[52,9],[54,30],[50,36],[31,36],[27,30]],st);f.rect(27,9,27,3,sd);f.poly([[38,20],[55,19],[55,23],[38,24]],dk,{flat:true,bias:-2});f.rect(45,24,2.4,11,sd);[47,50,53].forEach(x=>{f.px(x,28,f.tone('steeld',0));f.px(x,31,f.tone('steeld',0));});}
    else{f.ell(41,24,12.5,12,st);f.poly([[29,26],[53,26],[53,30],[50,36],[33,36],[29,30]],st);f.poly([[39,22],[54,21],[54,25],[39,26]],dk,{flat:true,bias:-2});f.poly([[46,26],[54,26],[53,34],[47,35]],sd);f.rect(40,11,3,6,qm);}
    f.px(49,21,f.tone('acc',3));f.px(50,21,f.tone('acc',3));f.px(49,22,f.tone('acc',2));f.px(50,22,f.tone('acc',2));
    // the crest follows the element
    const top=hat==='greathelm'?9:12;
    if(el==='earth'){const rk=f.mat('rock','#8a6a44','bone');f.poly([[31,top],[30,top-8],[36,top-4],[40,top-10],[44,top-4],[50,top-7],[50,top]],rk);}
    else if(el==='fire'){const pl=f.mat('plume','#ff7a2a','hair');f.poly([[41,top],[36,top-5],[33,top-11],[29,top-6],[24,top-7],[26,top],[23,top+4],[30,top+5]],pl);f.poly([[36,top-1],[32,top-5],[29,top-2],[31,top+2]],ac,{flat:true});}
    else if(el==='ice'){[[[33,top+1],[30,top-10],[36,top-3]],[[38,top-1],[38,top-13],[43,top-3]],[[44,top],[49,top-9],[49,top]]].forEach(P=>f.poly(P,ac,{flat:true}));}
    else if(el==='lightning'){f.poly([[38,top],[34,top-8],[38,top-7],[35,top-13],[44,top-5],[40,top-6],[43,top]],ac,{flat:true});}
    else{const pl=f.mat('plume',el==='light'?'#fff0a0':el==='shadow'?'#a070f0':el==='water'?'#4aa8ff':'#8ad0a0','hair');f.poly([[41,top+1],[44,top-7],[42,top-12],[35,top-12],[28,top-8],[24,top],[30,top-3],[31,top+3],[35,top-1]],pl);}}
  // shoulders: a fur mantle or a pauldron
  if(L.fur){const fur=f.mat('fur','#e9eef4','hair'),fd=f.mat('furd','#b9c4d2','hair');f.poly([[24,40],[30,34],[42,36],[54,35],[58,42],[54,50],[46,46],[38,52],[30,48],[24,50]],fur);[[27,50],[34,52],[42,50],[50,50],[56,46]].forEach(q=>f.poly([[q[0]-2,q[1]-3],[q[0],q[1]+3],[q[0]+2,q[1]-3]],fd));}
  else{f.ell(33-w,43,7.2+w*.6,6.2+w*.3,st);if(el==='earth'||el==='ice'){f.poly([[28-w,40],[26-w,31],[31-w,37]],ac,{flat:true});f.poly([[32-w,38],[33-w,30],[36-w,38]],ac,{flat:true});}}
  // the front arm for a spear
  if(wpn==='spear'){f.limb([[52,45],[58,54],[62,60]],[4.4,4,3.6],sd);f.ell(62.6,61,3.4,3.4,st);}
  // shield
  if(L.sh==='round'){const sx=wpn==='spear'?38:50,wd=f.mat('rim',shade(pal.N||'#737d94',.8),'metal');f.ell(sx,64,13,13,wd);f.ell(sx,64,10.5,10.5,tb);f.ell(sx,64,4.5,4.5,ac,{flat:true});f.px(sx-1,62,[255,255,255]);for(let a=0;a<360;a+=45)f.px(sx+9*Math.cos(a*Math.PI/180),64+9*Math.sin(a*Math.PI/180),f.tone('gold',3));}
  else{f.poly([[40,44],[60,41],[66,52],[63,72],[54,86],[44,74],[39,58]],gd);f.poly([[43,47],[58,45],[62,53],[60,70],[54,80],[47,71],[43,58]],tb);h65Emblem(f,el,52,62,tb,el2?ac2:ac,gd);if(el2)glow.push(ac2);}
  return h65Glow(f.render(),f,glow.concat(f.mats.rock?[]:[]));}
// a soft halo round the glowing parts
function h65Glow(cv,f,mats){const W=f.W,H=f.H,x=cv.getContext('2d'),im=x.getImageData(0,0,W,H),d=im.data,ids={};f.parts.forEach((p,i)=>{if(p&&mats.includes(p.mat))ids[i]=hx2(f.mats[p.mat].r[2]);});
  function hx2(c){return c;}
  for(let y=0;y<H;y++)for(let xx=0;xx<W;xx++){const i=y*W+xx;if(d[i*4+3])continue;let best=0,col=null;for(let b=-3;b<=3;b++){const yy=y+b;if(yy<0||yy>=H)continue;for(let a=-3;a<=3;a++){const x2=xx+a;if(x2<0||x2>=W)continue;const c=ids[f.part[yy*W+x2]];if(!c)continue;const g=1-Math.hypot(a,b)/4;if(g>best){best=g;col=c;}}}
    if(col){const j=i*4;d[j]=col[0];d[j+1]=col[1];d[j+2]=col[2];d[j+3]=Math.round(best*130);}}
  x.putImageData(im,0,0);return cv;}
try{window.__H65={H65,Fig65,h65Ramp,h65Knight};}catch(e){}
