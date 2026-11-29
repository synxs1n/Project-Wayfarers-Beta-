# Prototype sprite painter for the sample sheet: parts drawn as shapes at the sprite's real resolution, then shaded per part
# (lit edge upper left, shadow band lower right, cast shadow under overlapping parts), hue shifted ramps, coloured line art.
import numpy as np, colorsys, math
from PIL import Image, ImageDraw

def hexrgb(h): return tuple(int(h[i:i+2],16) for i in (1,3,5))
def ramp(base, kind='cloth', n=5):
    r5=ramp5(base,kind)
    if n==5: return r5
    out=[]
    for i in range(n):
        t=i/(n-1)*4; a=int(min(3,math.floor(t))); f=t-a; out.append(tuple(int(round(r5[a][k]+(r5[a+1][k]-r5[a][k])*f)) for k in range(3)))
    return out
def ramp5(base, kind='cloth'):
    r,g,b=[v/255 for v in hexrgb(base)]; h,s,v=colorsys.rgb_to_hsv(r,g,b)
    con={'cloth':1.0,'metal':1.45,'skin':.8,'hair':1.1,'leather':.9,'glow':.5,'wood':.9,'bone':.9}[kind]
    out=[]
    for i,(dv,ds,dh) in enumerate([(-.52,.16,.10),(-.30,.10,.06),(0,0,0),(.17,-.12,-.03),(.36,-.34,-.06)]):
        dv*=con
        hh=h
        # shadows drift to blue violet (0.72), lights drift to warm yellow (0.13)
        tgt=.72 if dv<0 else .13
        d=((tgt-hh+.5)%1)-.5; hh=(hh+d*abs(dh)*2.2)%1
        vv=max(0,min(1,v+dv*(1.0 if dv<0 else (1-v)*1.9+.25)))
        ss=max(0,min(1,s+ds*(1.2 if kind!='metal' else .6)))
        if kind=='metal' and i==4: ss*=.35; vv=min(1,vv+.12)
        out.append(tuple(int(round(c*255)) for c in colorsys.hsv_to_rgb(hh,ss,vv)))
    return out
def darker(c,f=.5,tint=(40,18,60),t=.35):
    return tuple(int(c[i]*f*(1-t)+tint[i]*t) for i in range(3))

class Fig:
    def __init__(s,W,H,sc=1.0,n=5,smooth=False):
        s.W,s.H,s.sc=W,H,sc; s.n=n; s.smooth=smooth; s.part=np.zeros((H,W),np.int32); s.parts=[None]; s.over=[]  # over: (x,y,rgb) detail pixels
        s.mats={}; s.tex={}
    def mat(s,name,base,kind='cloth'): s.mats[name]=dict(r=ramp(base,kind,s.n),kind=kind); return name
    def _new(s,mat,**o):
        s.parts.append(dict(mat=mat,flat=o.get('flat',False),bias=o.get('bias',0),noline=o.get('noline',False),soft=o.get('soft',False),join=o.get('join',None)))
        return len(s.parts)-1
    def _mask(s): return Image.new('1',(s.W,s.H),0)
    def _put(s,im,pid):
        m=np.array(im,dtype=bool); s.part[m]=pid; return pid
    def P(s,pts): k=s.sc; return [(x*k,y*k) for x,y in pts]
    def poly(s,pts,mat,**o):
        im=s._mask(); ImageDraw.Draw(im).polygon(s.P(pts),fill=1,outline=1); return s._put(im,o.get('pid') or s._new(mat,**o))
    def ell(s,cx,cy,rx,ry,mat,**o):
        k=s.sc; im=s._mask(); ImageDraw.Draw(im).ellipse([(cx-rx)*k,(cy-ry)*k,(cx+rx)*k,(cy+ry)*k],fill=1); return s._put(im,o.get('pid') or s._new(mat,**o))
    def limb(s,pts,radii,mat,**o):
        # tapered capsule chain
        k=s.sc; im=s._mask(); d=ImageDraw.Draw(im)
        for i in range(len(pts)-1):
            (x0,y0),(x1,y1)=pts[i],pts[i+1]; r0,r1=radii[i],radii[i+1]; n=int(max(abs(x1-x0),abs(y1-y0))*2*k)+2
            for j in range(n+1):
                t=j/n; x=(x0+(x1-x0)*t)*k; y=(y0+(y1-y0)*t)*k; r=max(.6,(r0+(r1-r0)*t)*k)
                d.ellipse([x-r,y-r,x+r,y+r],fill=1)
        return s._put(im,o.get('pid') or s._new(mat,**o))
    def rect(s,x,y,w,h,mat,**o): return s.poly([(x,y),(x+w-1/s.sc,y),(x+w-1/s.sc,y+h-1/s.sc),(x,y+h-1/s.sc)],mat,**o)
    def erase(s,pts):
        im=s._mask(); ImageDraw.Draw(im).polygon(s.P(pts),fill=1); s.part[np.array(im,dtype=bool)]=0
    # ---- detail pixels (drawn after shading) ----
    def px(s,x,y,c): s.over.append((int(round(x*s.sc)),int(round(y*s.sc)),c))
    def line(s,x0,y0,x1,y1,c):
        k=s.sc; n=int(max(abs(x1-x0),abs(y1-y0))*k)+1
        for j in range(n+1):
            t=j/max(1,n); s.over.append((int(round((x0+(x1-x0)*t)*k)),int(round((y0+(y1-y0)*t)*k)),c))
    def tone(s,mat,i): return s.mats[mat]['r'][i]
    def render(s):
        H,W=s.H,s.W; part=s.part; filled=part>0
        tone=np.full((H,W),(s.n-1)//2,np.int8)
        def run(dx,dy):
            # distance (in steps) to leave the own part going (dx,dy), capped
            d=np.zeros((H,W),np.int16); cur=np.ones((H,W),bool); sh=part.copy()
            for i in range(1,24):
                sh=np.roll(np.roll(sh,-dy,0),-dx,1)
                if dy>0: sh[-dy:,:]=0
                if dy<0: sh[:-dy,:]=0
                if dx>0: sh[:,-dx:]=0
                if dx<0: sh[:,:-dx]=0
                same=(sh==part)&cur; d[same]=i; cur=same
                if not cur.any(): break
            return d
        dTL=run(-1,-1); dBR=run(1,1); dT=run(0,-1); dB=run(0,1); dL=run(-1,0); dR=run(1,0)
        thick=dTL+dBR+1
        for pid in range(1,len(s.parts)):
            p=s.parts[pid]; m=part==pid
            if not m.any(): continue
            if p['flat']: tone[m]=(s.n-1)//2+p['bias']*(2 if s.smooth else 1); continue
            if s.smooth:
                ys,xs=np.nonzero(m); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); bw,bh=x1-x0+1,y1-y0+1
                yy,xx=np.mgrid[0:H,0:W]; u=((xx-x0)/max(1,bw)+(yy-y0)/max(1,bh))/2
                tt=np.clip(dBR/np.maximum(1,thick-1),0,1); edge=np.minimum(dTL,dBR)/np.maximum(1,thick*.5)
                val=.58*tt+.30*(1-u)+.12*np.clip(edge,0,1)
                if s.mats[p['mat']]['kind']=='metal': val=np.clip(.5+(val-.5)*1.35,0,1)
                t=np.round(val*(s.n-1)).astype(np.int8); t=np.clip(t+p['bias'],0,s.n-1)
                if p['soft']: t=np.clip(t,1,s.n-2)
                tone[m]=t[m]; continue
            ys,xs=np.nonzero(m); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); bw,bh=x1-x0+1,y1-y0+1
            yy,xx=np.mgrid[0:H,0:W]
            u=((xx-x0)/max(1,bw)+(yy-y0)/max(1,bh))/2
            t=np.full((H,W),2,np.int8)
            band=np.maximum(1,np.round(thick*.30)).astype(np.int16)
            t[(dBR<band)]=1
            t[(dBR<np.maximum(1,np.round(thick*.12)))&(thick>=7)]=0
            lit=(dTL<np.maximum(1,np.round(thick*.22)))
            t[lit]=3
            t[(dTL<=0)&(thick>=9)&(dT<=1)]=4 if s.mats[p['mat']]['kind']=='metal' else 3
            if s.mats[p['mat']]['kind']=='metal':
                t[(dTL==1)&(thick>=6)]=4
            big=(bw>=10)&(bh>=10)
            if big: t[(u>.72)&(t>0)]-=1
            if p['soft']: t=np.clip(t,1,3)
            t=np.clip(t+p['bias'],0,4)
            tone[m]=t[m]
        # surface texture per material: scales, rock facets, bark grain (one tone up or down, never on the outline)
        yy,xx=np.mgrid[0:H,0:W]
        def hsh(a,b): return ((a*73856093)^(b*19349663)^((a+b)*83492791))&1023
        for pid in range(1,len(s.parts)):
            p=s.parts[pid]; tx=s.tex.get(p['mat'])
            if not tx or p['flat']: continue
            m=(part==pid)&(dTL>0)&(dBR>0)
            if tx=='scale':
                row=yy//4; ox=(xx+(row%2)*3)%6
                dn=m&(((yy%4==3)&(ox!=0))|((yy%4==2)&(ox==0))|((yy%4==1)&(ox==0))); upm=m&(yy%4==0)&((ox==2)|(ox==3))
            elif tx=='rock':
                hv=hsh(xx//6+ (yy//5)%2,yy//5); edge=((xx+ (yy//5)%2*3)%6==0)|(yy%5==0)
                dn=m&(edge&(hv%3!=0)|(hv%7==0)); upm=m&~edge&(hv%5==1)&((xx+yy)%2==0)
            elif tx=='bark':
                hv=hsh(xx//1,(yy+hsh(xx,7)%9)//9); dn=m&((xx+hsh(yy//9,3)%3)%5==0)&(hv%3==0); upm=m&((xx%4==2))&(hv%4==0)
            else: continue
            tone[dn]=np.maximum(0,tone[dn]-1); tone[upm]=np.minimum(s.n-1,tone[upm]+1)
        # cast shadow: a part drawn later sitting up-left within 2 px darkens what is under it
        for (dx,dy) in ((1,1),(1,2),(2,2),(0,1)):
            sh=np.roll(np.roll(part,dy,0),dx,1); sh[:dy,:]=0; sh[:,:dx]=0
            c=filled&(sh>part)&(sh>0)
            for pid in range(1,len(s.parts)):
                if s.parts[pid]['flat']: c&=~(part==pid)
            if s.smooth: tone[c]=np.maximum(0,tone[c]-(2 if (dx,dy) in ((1,1),(0,1)) else 1))
            elif (dx,dy)==(1,1) or (dx,dy)==(0,1): tone[c]=np.minimum(tone[c],1)
            else: tone[c]=np.minimum(tone[c],np.maximum(1,tone[c]-1))
        rgb=np.zeros((H,W,4),np.uint8)
        for pid in range(1,len(s.parts)):
            p=s.parts[pid]; m=part==pid
            if not m.any(): continue
            r=s.mats[p['mat']]['r']
            for i in range(s.n):
                mm=m&(tone==i); rgb[mm,:3]=r[i]; rgb[mm,3]=255
        # line art: interior lines = deep tone of the part underneath, on the boundary with a part drawn later
        line=np.zeros((H,W),bool)
        for (dx,dy) in ((1,0),(-1,0),(0,1),(0,-1)):
            nb=np.roll(np.roll(part,dy,0),dx,1)
            if dy>0: nb[:dy,:]=0
            if dy<0: nb[dy:,:]=0
            if dx>0: nb[:,:dx]=0
            if dx<0: nb[:,dx:]=0
            line|=filled&(nb>part)
        for pid in range(1,len(s.parts)):
            p=s.parts[pid]; m=line&(part==pid)
            if not m.any() : continue
            # skip the line where the neighbour is joined to this part (same limb)
            r=s.mats[p['mat']]['r']; rgb[m,:3]=darker(r[0],.8,t=.25)
        # outer outline, one pixel inside the silhouette, coloured by the part (darker on the shadow side)
        edge=np.zeros((H,W),bool); lit_edge=np.zeros((H,W),bool)
        for (dx,dy) in ((1,0),(-1,0),(0,1),(0,-1)):
            nb=np.roll(np.roll(filled,dy,0),dx,1)
            if dy>0: nb[:dy,:]=False
            if dy<0: nb[dy:,:]=False
            if dx>0: nb[:,:dx]=False
            if dx<0: nb[:,dx:]=False
            e=filled&~nb; edge|=e
            if (dx,dy) in ((1,0),(0,1)): lit_edge|=e   # the empty neighbour is up or left
        for pid in range(1,len(s.parts)):
            p=s.parts[pid]; m=edge&(part==pid)
            if not m.any(): continue
            r=s.mats[p['mat']]['r']
            if p['noline']: continue
            rgb[m&~lit_edge,:3]=darker(r[0],.55,t=.45); rgb[m&lit_edge,:3]=darker(r[0],.85,t=.3)
            if s.mats[p['mat']]['kind']=='glow': rgb[m,:3]=r[max(1,(s.n-1)//4)]
        for (x,y,c) in s.over:
            if 0<=x<W and 0<=y<H:
                if c is None: rgb[y,x]=(0,0,0,0)
                else: rgb[y,x,:3]=c[:3]; rgb[y,x,3]=255
        return Image.fromarray(rgb,'RGBA')

def glow(im,color,rad=2,alpha=90):
    a=np.array(im); H,W=a.shape[:2]; m=a[...,3]>0; g=np.zeros((H,W),np.float32)
    for dy in range(-rad,rad+1):
        for dx in range(-rad,rad+1):
            d=math.hypot(dx,dy)
            if d>rad+.3: continue
            sh=np.roll(np.roll(m,dy,0),dx,1); g=np.maximum(g,sh*(1-d/(rad+1)))
    out=np.zeros_like(a); out[...,:3]=color; out[...,3]=(g*alpha).astype(np.uint8); out[m]=a[m]; return Image.fromarray(out,'RGBA')
