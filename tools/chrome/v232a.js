// v0.22.64 (mon63.js): a foe is the size the settled stage gives it, not the size of the stage while the battle was still being laid out.
// The bug (0.22.60 to 0.22.63): spriteOf keeps a foe's stage canvas from the first ask; the size rule looks at the stage height (a tall boss
// must not poke above it); the first ask could come while the stage was still short, so the boss stayed small for the whole fight (Cinderking
// Varroth at 4 backing px per art px instead of 6 on a 1280x800 window), while its second idle frame had the right size.
//  1 six Scourges at 1280x800, each in its own fight started the way the game starts it: the canvas the stage draws (IMG 'bm:<art>') is at the
//    backing px per art px the settled stage asks for (round(fs11Scale x K), less only if the art would rise above the stage), the second idle
//    frame is the same size, and the boss stands at least half the stage high
//  2 a field fight: every foe the same way
// Usage (from tools/chrome): PWHTML=<abs path to out/aurelis3.html> node v232a.js
const {open,chk,done}=require('./pw');
setTimeout(()=>{console.log('FAIL watchdog: v232a ran over 280 s');process.exit(1);},280000).unref();
const META=`localStorage.clear();localStorage.setItem('aurelis-meta-v1',JSON.stringify({cfg:{speed:2,enc:'off',diff:'normal',music:0,sfx:0,gfx:'medium',rmotion:false,hints:false,tips:false,goals:false}}));`;
const READ=()=>{const A=__A,T=A.TW.get,B=A.B,IMG=T('IMG'),BL=T('BL'),FS11=T('FS11'),K=document.getElementById('bcv')._ss||2;
  return B.en.filter(e=>e.hp>0).map(e=>{const sp=T('fs11Spec')(e.art),c=T('spriteOf')(e),c0=IMG['bm:'+e.art],c1=IMG['bm:'+e.art+'#idle1'];if(!sp||!c)return {art:e.art,skip:1};
    let want=Math.max(1,Math.round(T('fs11Scale')(e.art)*K-.01));const room=BL.H-2-FS11.top-(sp.fly?FS11.hov:0);while(want>1&&(sp.H-sp.T)*want/K>room)want--;
    const got=Math.round(c.height*K/sp.H*100)/100;return {art:e.art,want,got,m63:c._m63||0,same:!c1||Math.abs(c1.height-c.height)<.01,h:Math.round(c.height),H:BL.H,boss:!!e.boss,kept:c===c0};});};
(async()=>{const H=await open({w:1280,h:800,pre:META,tag:'v232a'});
  await H.ev(()=>{const A=__A,T=A.TW.get;A.ACT.new();['mira','lumen','oren'].forEach(id=>A.ACT.pickS(id));A.ACT.begin();A.ACT.storyOk();A.V.modal=null;Object.values(A.G.roster).forEach(c=>{c.lv=40;c.S=T('calcStats')(c);c.hp=c.S.mhp;c.mp=c.S.mmp;});A.G.stage=1;A.G.cleared=[1,0,0,0,0];});
  const settle=async()=>{for(let i=0;i<80;i++){await H.wait(250);if(await H.ev(()=>{const B=__A.B;return !!(B&&B.cur&&B.mode==='cmd'&&B.cur.side==='p');}))break;}await H.wait(1700);};
  const keys=await H.ev(()=>__A.GPOOL.slice(0,6));const rows=[];
  for(const k of keys){await H.ev(k=>{const A=__A;if(A.B)A.finishBattle('x');A.V.modal=null;A.G.run.bosses[1]=k;Object.values(A.G.roster).forEach(c=>{c.hp=c.S.mhp;});A.TW.get('startBattle')({stage:1,kind:'boss'});A.render();},k);await settle();
    const r=(await H.ev(READ)).filter(o=>!o.skip&&o.boss)[0];rows.push(Object.assign({k},r));}
  console.log(rows.map(r=>`${r.k}: ${r.got} of ${r.want} px per art px, ${r.h} of ${r.H} high`).join('; '));
  chk(`1 ${rows.length} Scourges are the size the settled stage asks for (${rows.map(r=>r.got).join(', ')} against ${rows.map(r=>r.want).join(', ')})`,rows.length>=5&&rows.every(r=>r&&r.got===r.want)||JSON.stringify(rows.filter(r=>!r||r.got!==r.want)));
  chk(`1 the second idle frame is the same size, and each stands at least half the stage high (${rows.map(r=>r.h).join(', ')} of ${rows[0]&&rows[0].H})`,rows.every(r=>r.same&&r.h>=r.H*.5)||JSON.stringify(rows));
  await H.ev(()=>{const A=__A;if(A.B)A.finishBattle('x');A.V.modal=null;A.TW.get('startBattle')({stage:1,kind:'wild'});A.render();});await settle();
  const f=(await H.ev(READ)).filter(o=>!o.skip);
  chk(`2 a field fight: ${f.length} foes at ${f.map(o=>o.got).join(', ')} px per art px (asked ${f.map(o=>o.want).join(', ')})`,f.length>0&&f.every(o=>o.got===o.want&&o.same)||JSON.stringify(f));
  const e=await H.ev(()=>window.__M63.err);chk(`no error from the foe painter (${e})`,!e);
  done(H);})();
