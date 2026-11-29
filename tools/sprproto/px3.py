# Painter 3: every shape carries a surface direction (round limbs, domed ellipses, bevelled plates), so parts are lit as solid forms;
# limbs also carry "along" and "across" coordinates, so scales and belly plates follow the body's curve.
import numpy as np, math
from PIL import Image
from px import ramp, darker, hexrgb
class F3:
    def __init__(s,W,H,sc=1.0,n=9):
        s.W,s.H,s.sc,s.n=W,H,sc,n; z=lambda t=np.float32: np.zeros((H,W),t)
        s.part=z(np.int32); s.nx=z(); s.ny=z(); s.ps=z(); s.pv=z(); s.parts=[None]; s.mats={}; s.tex={}; s.over=[]
        s.yy,s.xx=np.mgrid[0:H,0:W].astype(np.float32)
    def mat(s,name,base,kind='cloth',spec=0.0,tex=None):
        s.mats[name]=dict(r=ramp(base,kind,s.n),kind=kind,spec=spec); 
        if tex: s.tex[name]=tex
        return name
    def _new(s,mat,**o): s.parts.append(dict(mat=mat,flat=o.get('flat',False),bias=o.get('bias',0),dome=o.get('dome',1.0))); return len(s.parts)-1
    def limb(s,pts,radii,mat,**o):
        k=s.sc; pid=o.get('pid') or s._new(mat,**o); best=np.full((s.H,s.W),9.0,np.float32); acc=0.0
        for i in range(len(pts)-1):
            x0,y0=pts[i][0]*k,pts[i][1]*k; x1,y1=pts[i+1][0]*k,pts[i+1][1]*k; r0,r1=radii[i]*k,radii[i+1]*k; L=math.hypot(x1-x0,y1-y0) or 1e-6
            R=max(r0,r1)+2; xa,xb=int(max(0,min(x0,x1)-R)),int(min(s.W,max(x0,x1)+R+1)); ya,yb=int(max(0,min(y0,y1)-R)),int(min(s.H,max(y0,y1)+R+1))
            if xb<=xa or yb<=ya: acc+=L; continue
            X=s.xx[ya:yb,xa:xb]+.5; Y=s.yy[ya:yb,xa:xb]+.5; ux,uy=(x1-x0)/L,(y1-y0)/L
            t=np.clip(((X-x0)*ux+(Y-y0)*uy)/L,0,1); cx=x0+ux*L*t; cy=y0+uy*L*t; r=r0+(r1-r0)*t; dx=X-cx; dy=Y-cy; d=np.sqrt(dx*dx+dy*dy)/np.maximum(r,.5)
            m=(d<=1)&(d<best[ya:yb,xa:xb])
            for arr,val in ((s.nx,dx/np.maximum(r,.5)),(s.ny,dy/np.maximum(r,.5)),(s.ps,(acc+L*t)/k),(s.pv,(dx*-uy+dy*ux)/np.maximum(r,.5))): arr[ya:yb,xa:xb][m]=val[m]
            s.part[ya:yb,xa:xb][m]=pid; best[ya:yb,xa:xb][m]=d[m]; acc+=L
        return pid
    def ell(s,cx,cy,rx,ry,mat,**o):
        k=s.sc; pid=o.get('pid') or s._new(mat,**o); dx=(s.xx+.5-cx*k)/(rx*k); dy=(s.yy+.5-cy*k)/(ry*k); m=dx*dx+dy*dy<=1
        s.part[m]=pid; s.nx[m]=dx[m]; s.ny[m]=dy[m]; s.ps[m]=s.xx[m]/k; s.pv[m]=dy[m]; return pid
    def poly(s,pts,mat,bevel=3.0,**o):
        from PIL import ImageDraw
        k=s.sc; pid=o.get('pid') or s._new(mat,**o); im=Image.new('1',(s.W,s.H),0); ImageDraw.Draw(im).polygon([(x*k,y*k) for x,y in pts],fill=1,outline=1); m=np.array(im,dtype=bool)
        s.part[m]=pid; s.nx[m]=0; s.ny[m]=0; s.ps[m]=s.xx[m]/k; s.pv[m]=0
        # bevel: the surface turns away near each edge
        b=max(1,int(round(bevel*k))); inside=m.copy(); dist=np.zeros((s.H,s.W),np.float32); gx=np.zeros_like(dist); gy=np.zeros_like(dist)
        for (dx,dy) in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1),(1,-1),(-1,1)):
            run=np.zeros((s.H,s.W),np.float32); cur=m.copy(); sh=m.copy()
            for i in range(1,b+1):
                sh=np.roll(np.roll(sh,-dy*1,0),-dx*1,1); cur=cur&sh; run[cur]=i
            w=np.clip(1-run/b,0,1)*m; nrm=math.hypot(dx,dy); gx+=w*dx/nrm; gy+=w*dy/nrm
        g=np.sqrt(gx*gx+gy*gy); sc_=np.minimum(1,g)*.85/np.maximum(g,1e-4); s.nx[m]=(gx*sc_)[m]; s.ny[m]=(gy*sc_)[m]
        return pid
    def px(s,x,y,c): s.over.append((int(round(x*s.sc)),int(round(y*s.sc)),c))
    def tone(s,mat,i): return s.mats[mat]['r'][i]
    def render(s,light=(-.5,-.68,.54)):
        H,W,n=s.H,s.W,s.n; part=s.part; filled=part>0; lx,ly,lz=light; ll=math.sqrt(lx*lx+ly*ly+lz*lz); lx,ly,lz=lx/ll,ly/ll,lz/ll
        nz=np.sqrt(np.clip(1-s.nx**2-s.ny**2,0,1)); dif=s.nx*lx+s.ny*ly+nz*lz
        hx_,hy_,hz_=lx,ly,lz+1; hl=math.sqrt(hx_*hx_+hy_*hy_+hz_*hz_); spec=np.clip((s.nx*hx_+s.ny*hy_+nz*hz_)/hl,0,1)**18
        val=np.clip(.40+.62*dif,0,1)
        # ambient occlusion and cast shadow from parts drawn later that sit up-left
        occ=np.zeros((H,W),np.float32)
        for d in range(1,7):
            sh=np.roll(np.roll(part,d,0),d,1); sh[:d,:]=0; sh[:,:d]=0; occ=np.maximum(occ,(filled&(sh>part))*(1-(d-1)/6))
        val=val*(1-.42*occ)
        tone=np.zeros((H,W),np.int16); rgb=np.zeros((H,W,4),np.uint8)
        for pid in range(1,len(s.parts)):
            p=s.parts[pid]; m=part==pid
            if not m.any(): continue
            M=s.mats[p['mat']]; v=val.copy()
            if p['flat']: tone[m]=np.clip((n-1)//2+p['bias'],0,n-1); continue
            v=v+M['spec']*spec; tx=s.tex.get(p['mat']); d_=np.zeros((H,W),np.float32)
            if tx=='scale':
                a=np.arcsin(np.clip(s.pv,-1,1)); row=np.floor(s.ps/2.6); cu=(a/.42+ (row%2)*.5)%1.0; cvv=(s.ps/2.6)%1.0
                arc=((cvv<.22)&(np.abs(cu-.5)<.42))|((cu<.1)|(cu>.9))&(cvv<.6); d_[arc]=-.26; d_[(cvv>.45)&(cvv<.8)&(np.abs(cu-.5)<.22)]=.12
            elif tx=='plates':
                cvv=(s.ps/3.4)%1.0; d_[cvv<.16]=-.22; d_[(cvv>.2)&(cvv<.42)]=.08
            elif tx=='fin':
                cvv=(s.ps/2.2)%1.0; d_[cvv<.3]=-.12
            v=np.clip(v+d_,0,1); t=np.clip(np.round(v*(n-1)).astype(np.int16)+p['bias'],0,n-1); tone[m]=t[m]
        for pid in range(1,len(s.parts)):
            p=s.parts[pid]; m=part==pid
            if not m.any(): continue
            r=s.mats[p['mat']]['r']
            for i in range(n):
                mm=m&(tone==i); rgb[mm,:3]=r[i]; rgb[mm,3]=255
        def nb(a,dx,dy,fill=0):
            o=np.full_like(a,fill); ys=slice(max(0,dy),H+min(0,dy)); xs=slice(max(0,dx),W+min(0,dx)); yd=slice(max(0,-dy),H+min(0,-dy)); xd=slice(max(0,-dx),W+min(0,-dx)); o[ys,xs]=a[yd,xd]; return o
        line=np.zeros((H,W),bool); edge=np.zeros((H,W),bool); lit=np.zeros((H,W),bool)
        for (dx,dy) in ((1,0),(-1,0),(0,1),(0,-1)):
            q=nb(part,dx,dy); line|=filled&(q>part); e=filled&(q==0); edge|=e
            if (dx,dy) in ((1,0),(0,1)): lit|=e
        for pid in range(1,len(s.parts)):
            p=s.parts[pid]; r=s.mats[p['mat']]['r']; glowk=s.mats[p['mat']]['kind']=='glow'
            m=line&(part==pid); rgb[m,:3]=darker(r[0],.9,t=.2) if not glowk else r[2]
            m=edge&(part==pid)
            if glowk: rgb[m,:3]=r[max(1,n//3)]; continue
            rgb[m&~lit,:3]=darker(r[0],.6,t=.4); rgb[m&lit,:3]=darker(r[1],.9,t=.2)
        # a cool rim of bounced light just inside the shadow side outline
        rim=filled&~edge&nb(edge&~lit,-1,-1,False)&(dif<-.25)
        rgb[rim,:3]=(rgb[rim,:3].astype(np.float32)*.72+np.array([120,150,230],np.float32)*.28).astype(np.uint8)
        for (x,y,c) in s.over:
            if 0<=x<W and 0<=y<H: rgb[y,x,:3]=c[:3]; rgb[y,x,3]=255
        return Image.fromarray(rgb,'RGBA')
    def line(s,x0,y0,x1,y1,c):
        k=s.sc; nn=int(max(abs(x1-x0),abs(y1-y0))*k)+1
        for j in range(nn+1):
            t=j/max(1,nn); s.over.append((int(round((x0+(x1-x0)*t)*k)),int(round((y0+(y1-y0)*t)*k)),c))
