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
try{window.__H65={H65,Fig65,h65Ramp};}catch(e){}
