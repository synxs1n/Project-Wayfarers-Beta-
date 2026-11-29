import numpy as np, colorsys, math
from PIL import Image
def bosspass(path):
    a=np.array(Image.open(path).convert('RGBA')).astype(np.float32); H,W=a.shape[:2]
    al=a[...,3]; op=al>=250; rgb=a[...,:3].copy(); lum=rgb@np.array([.3,.59,.11],np.float32)
    dark=op&(lum<46)
    def sh(m,dx,dy,fill=0):
        o=np.full_like(m,fill); ys=slice(max(0,dy),H+min(0,dy)); xs=slice(max(0,dx),W+min(0,dx)); yd=slice(max(0,-dy),H+min(0,-dy)); xd=slice(max(0,-dx),W+min(0,-dx)); o[ys,xs]=m[yd,xd]; return o
    # 1 line art takes the colour of what it outlines
    col=op&~dark; acc=np.zeros((H,W,3),np.float32); n=np.zeros((H,W),np.float32)
    for dy in range(-2,3):
        for dx in range(-2,3):
            if dx==0 and dy==0: continue
            w=1/(abs(dx)+abs(dy)); m=sh(col,dx,dy,False); c=np.stack([sh(rgb[...,k],dx,dy) for k in range(3)],-1); acc+=c*(m*w)[...,None]; n+=m*w
    mean=acc/np.maximum(n,1e-3)[...,None]
    outside=np.zeros((H,W),bool)
    for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)): outside|=~sh(al>40,dx,dy,False)
    tint=np.array([34,16,58],np.float32)
    cnt=np.zeros((H,W),np.float32)
    for dy in (-1,0,1):
        for dx in (-1,0,1): cnt+=sh(dark,dx,dy,False)
    blob=dark&(cnt>=6)
    for dx,dy in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1),(1,-1),(-1,1)): blob|=dark&sh(dark&(cnt>=7),dx,dy,False)
    li=dark&(n>0)&~outside&~blob; lo=dark&(n>0)&outside
    rgb[li]=mean[li]*.50*.8+tint*.2; rgb[lo]=mean[lo]*.30*.7+tint*.3
    # 2 tone curve with hue drift: deeper cool shadows, warmer lights, a little more colour
    m=op&~dark; r=rgb[m]/255.0; mx=r.max(1); mn=r.min(1); v=mx; s=np.where(mx>0,(mx-mn)/np.maximum(mx,1e-4),0)
    v2=np.clip(.5+(v-.5)*1.16+ (v-.5)**3*.5,0,1); k=np.where(v>0,v2/np.maximum(v,1e-4),1)[:,None]; r=r*k
    g=r.mean(1,keepdims=True); r=np.clip(g+(r-g)*(1.14-.10*s[:,None]),0,1)
    t=np.clip((v-.55)/.45,0,1)[:,None]; d=np.clip((.45-v)/.45,0,1)[:,None]
    r=r*(1-t*.10)+np.array([1.0,.93,.74])*t*.10; r=r*(1-d*.16)+np.array([.16,.10,.34])*d*.16
    rgb[m]=np.clip(r,0,1)*255
    # 3 light from the upper left: a lit rim just inside the outline, a darker one on the far side
    solid=al>40; e_tl=m&~sh(solid,2,2,False)&~sh(solid,1,1,False) ; e_tl|=m&~sh(solid,2,2,False)&sh(dark,1,1,False)
    e_br=m&~sh(solid,-2,-2,False)&sh(dark,-1,-1,False)
    rgb[e_tl]=np.clip(rgb[e_tl]*1.0+ (255-rgb[e_tl])*.38,0,255); rgb[e_br]=rgb[e_br]*.80+tint*.06
    a[...,:3]=rgb
    # 4 the glowing accents bloom a little
    rr=rgb/255.0; mx=rr.max(2); mn=rr.min(2); sat=np.where(mx>0,(mx-mn)/np.maximum(mx,1e-4),0); hot=op&(mx>.86)&(sat>.5)
    glow=np.zeros((H,W),np.float32); gc=np.zeros((H,W,3),np.float32)
    for dy in range(-3,4):
        for dx in range(-3,4):
            dd=math.hypot(dx,dy)
            if dd>3.2 or dd==0: continue
            w=(1-dd/4)*.5; mk=sh(hot,dx,dy,False); cc=np.stack([sh(rgb[...,k]*hot,dx,dy) for k in range(3)],-1)
            upd=mk&(w>glow); glow=np.where(upd,w,glow); gc[upd]=cc[upd]
    tgt=(glow>0)&~hot&op&~dark
    a[tgt,:3]=a[tgt,:3]*(1-glow[tgt,None]*.8)+gc[tgt]*glow[tgt,None]*.8
    return Image.fromarray(np.clip(a,0,255).astype(np.uint8),'RGBA')
if __name__=='__main__':
    ns=['drake','cinderking','thornwarden','queenmantis']; sh_=Image.new('RGBA',(250*len(ns),125),(42,36,56,255))
    for i,n in enumerate(ns):
        o=Image.open('m_%s.png'%n).convert('RGBA'); b=bosspass('m_%s.png'%n); b.save('nb_%s.png'%n); sh_.alpha_composite(o,(i*250,2)); sh_.alpha_composite(b,(i*250+124,2))
    sh_.resize((sh_.width*3,sh_.height*3),Image.NEAREST).save('n_boss_3x.png')
