from px import *
def halo(im,f,mats,rad=3,amt=120):
    a=np.array(im); H,W=a.shape[:2]; emp=a[...,3]==0; best=np.zeros((H,W),np.float32); col=np.zeros((H,W,3),np.float32)
    for mat,color in mats:
        ids=[i for i,p in enumerate(f.parts) if p and p['mat']==mat]; m=np.isin(f.part,ids)
        for dy in range(-rad,rad+1):
            for dx in range(-rad,rad+1):
                d=math.hypot(dx,dy)
                if d>rad+.3: continue
                g=np.roll(np.roll(m,dy,0),dx,1)*(1-d/(rad+1)); u=g>best; best[u]=g[u]; col[u]=color
    a[emp,:3]=col[emp]; a[emp,3]=(best[emp]*amt).astype(np.uint8); return Image.fromarray(a,'RGBA')
def bolt(f,pts,mat,r=1.1):
    for i in range(len(pts)-1): f.limb([pts[i],pts[i+1]],[r,r],mat,flat=True)
def tri(f,a,b,c,mat,**o): return f.poly([a,b,c],mat,**o)

def drake():
    f=Fig(120,120); bl=f.mat('scale','#2c5fbe','hair'); bd=f.mat('scaled','#1d3f8c','hair'); be=f.mat('belly','#cfe8f2','bone'); fin=f.mat('fin','#55d6e8'); gd=f.mat('horn','#f0bc3c','metal')
    lt=f.mat('bolt','#ffe45a','glow'); ey=f.mat('eye','#ffe45a','glow'); mo=f.mat('mouth','#6a1830'); tg=f.mat('tongue','#e8566a'); th=f.mat('tooth','#f6f8ff','bone'); wa=f.mat('water','#9fdcff','glow')
    f.tex.update({bl:'scale',bd:'scale'})
    path=[(10,78),(20,98),(44,110),(72,104),(88,84),(76,62),(56,52),(50,36),(62,22)]; rad=[3,6.5,10.5,12.5,12.5,11.5,10.5,10,9.5]
    # tail fin, dorsal fins behind the body
    f.poly([(12,80),(2,64),(8,62),(6,52),(16,62),(18,74)],fin)
    for (a,b,c) in (((30,112),(34,119),(40,113)),((52,116),(58,119),(62,113)),((84,100),(96,104),(92,92)),((94,82),(104,80),(96,72)),((86,62),(96,54),(82,54)),((44,50),(36,40),(46,42)),((42,34),(36,24),(46,28))): tri(f,a,b,c,fin)
    f.limb(path,rad,bl)
    # pale belly along the inner curve
    f.limb([(26,96),(44,102),(66,98),(78,84),(70,68),(60,58),(57,42),(64,30)],[3,5.5,6.5,6.5,6,5.5,5,4.5],be)
    for (x0,y0,x1,y1) in ((32,95,31,102),(40,97,39,106),(48,98,48,107),(56,97,57,105),(64,93,67,102),(71,87,77,92),(74,80,82,82),(72,72,79,70),(66,64,72,60),(59,55,64,52),(56,46,62,45),(57,38,63,37),(60,31,66,32)): f.line(x0,y0,x1,y1,f.tone('belly',1))
    for (x,y) in ((18,90),(30,106),(48,112),(70,110),(84,96),(92,84),(86,72),(74,58),(52,58),(46,44),(48,30)): f.px(x,y,f.tone('scale',3)); f.px(x+1,y,f.tone('scale',3)); f.px(x,y+1,f.tone('scale',0))
    # head: long and lean, jaws open, a slit eye under a heavy brow
    f.poly([(56,20),(36,10),(46,12),(30,2),(52,6),(66,14)],gd); f.poly([(64,14),(54,0),(66,4),(74,12)],gd)
    f.poly([(64,36),(92,38),(112,46),(108,50),(84,50),(66,44)],bd)                                                # lower jaw
    f.poly([(68,30),(106,32),(108,46),(70,42)],mo,flat=True,bias=-1); f.poly([(74,39),(96,41),(104,46),(78,44)],tg,flat=True)
    f.poly([(54,24),(62,12),(82,7),(100,12),(118,24),(116,30),(100,33),(72,31),(56,34)],bl)                       # skull and snout
    for x in (78,85,92,99,106,112): tri(f,(x,31),(x+1.5,37),(x+3,31),th,flat=True,bias=1)
    for x in (84,91,98,104): tri(f,(x,46),(x+1.5,41),(x+3,46),th,flat=True,bias=1)
    f.poly([(80,17),(92,16),(94,20),(82,21)],ey,flat=True); f.rect(86,16,2,5,mo,flat=True,bias=-2)
    f.poly([(74,12),(96,11),(100,16),(78,16)],bd)                                                                 # brow ridge
    f.px(114,24,f.tone('scaled',0)); f.px(115,24,f.tone('scaled',0))
    f.poly([(56,26),(44,28),(52,34),(42,42),(58,38)],fin); f.poly([(60,36),(52,46),(62,42)],fin)
    f.limb([(112,28),(118,36),(114,44)],[1.2,1,.8],gd,flat=True); f.limb([(106,30),(110,38)],[1,.8],gd,flat=True)   # whiskers
    # lightning
    bolt(f,[(20,20),(26,32),(20,38),(28,52),(22,58)],lt); bolt(f,[(104,50),(98,60),(106,66),(100,78)],lt); bolt(f,[(112,6),(106,0)],lt); bolt(f,[(30,70),(36,76),(30,82)],lt,r=.8)
    for (x,y) in ((12,34),(110,90),(100,100),(6,44)): f.ell(x,y,1.2,1.2,lt,flat=True)
    # splash
    for (x,y) in ((14,114),(26,117),(98,114),(110,112),(84,117)): f.ell(x,y,4,2,wa,flat=True)
    im=f.render(); return halo(im,f,[(wa,(159,220,255)),(fin,(85,214,232)),(lt,(255,228,90)),(ey,(255,228,90))],rad=3,amt=110)

def cinderking():
    f=Fig(120,120); ob=f.mat('rock','#4a4354','metal'); od=f.mat('rockd','#2f2a3a','metal'); la=f.mat('lava','#ff8a2a','glow'); lc=f.mat('core','#ffd24a','glow'); ir=f.mat('iron','#8a8fa6','metal'); gd=f.mat('gold','#f0bc3c','metal')
    ash=f.mat('ash','#6a5a5a'); f.tex.update({ob:'rock',od:'rock'})
    f.poly([(34,42),(22,60),(16,96),(30,110),(92,110),(104,96),(98,60),(86,42)],ash,bias=-1)                    # cloak of cinders
    # hammer raised
    f.rect(96,26,5,52,ir); f.poly([(80,4),(116,4),(118,10),(118,24),(114,30),(82,30),(78,24),(78,10)],ob); f.rect(78,14,40,5,la,flat=True)
    # legs
    f.poly([(40,82),(58,82),(58,112),(36,112)],ob); f.poly([(64,82),(82,82),(86,112),(64,112)],od); f.poly([(32,108),(60,108),(60,116),(30,116)],ir); f.poly([(62,108),(90,108),(92,116),(62,116)],ir)
    # torso
    f.poly([(28,40),(92,40),(86,66),(78,86),(42,86),(34,66)],ob)
    f.poly([(40,80),(80,80),(82,88),(38,88)],ir)
    # far arm holding the hammer
    f.limb([(90,46),(102,56),(99,72)],[9,8,7],od); f.ell(98,74,7,7,ob)
    # head sunk between the shoulders
    f.poly([(48,24),(72,24),(74,40),(68,46),(52,46),(46,40)],ob); f.poly([(50,40),(70,40),(68,46),(52,46)],od)
    f.poly([(50,31),(58,32),(58,35),(51,35)],la,flat=True); f.poly([(62,32),(70,31),(69,35),(62,35)],la,flat=True)
    for x in (53,57,61,65): f.rect(x,41,2,3,la,flat=True)
    f.poly([(46,24),(74,24),(74,19),(46,19)],gd)
    for (a,b,c) in (((46,19),(48,8),(52,19)),((52,19),(56,4),(60,19)),((60,19),(64,4),(68,19)),((68,19),(72,8),(74,19))): tri(f,a,b,c,od)
    f.ell(60,21.5,2,2,la,flat=True)
    # pauldrons with spikes
    f.ell(30,42,14,11,ir); f.ell(90,42,13,10,ir)
    tri(f,(20,36),(14,18),(28,32),ir); tri(f,(30,32),(32,16),(38,34),ir); tri(f,(86,33),(92,18),(96,34),ir)
    # chest furnace
    f.ell(60,62,13,13,ir); f.ell(60,62,10,10,la,flat=True); f.ell(60,63,6,6,lc,flat=True)
    f.rect(59,52,2.4,20,ir); f.rect(50,61,20,2.4,ir)
    # near arm, fist to the ground
    f.limb([(26,48),(16,68),(22,88)],[10,9,9],ob); f.ell(24,96,10,9,ob); f.rect(16,84,16,4,ir)
    # lava cracks
    for pts in ([(38,50),(42,58),(38,66),(44,74)],[(82,50),(78,60),(83,68),(78,76)],[(46,90),(50,98),(46,104)],[(74,90),(71,98),(76,104)],[(16,62),(20,70),(15,78)],[(20,92),(26,98)],[(100,54),(104,62)],[(86,8),(90,12)],[(108,22),(112,26)]): bolt(f,pts,la,r=.9)
    for (x,y) in ((8,104),(112,98),(104,110),(12,30),(70,0)): f.ell(x,y,1.2,1.2,la,flat=True)
    im=f.render(); return halo(im,f,[(la,(255,138,42)),(lc,(255,210,74))],rad=3,amt=120)

def thornwarden():
    f=Fig(120,120); bk=f.mat('bark','#7a5234','wood'); bdk=f.mat('barkd','#523420','wood'); ms=f.mat('moss','#5fa33c','hair'); bl=f.mat('bloom','#ff7fa8','glow'); am=f.mat('amber','#ffc44a','glow'); th=f.mat('thorn','#e8d8b0','bone')
    vn=f.mat('vine','#3f7a34','hair'); wa=f.mat('water','#8fd8ff','glow'); ho=f.mat('hollow','#24161a'); f.tex.update({bk:'bark',bdk:'bark'})
    # antler branches with blossoms
    for pts in ([(48,26),(40,12),(30,6)],[(40,12),(42,2)],[(60,22),(60,6)],[(72,26),(82,12),(92,8)],[(82,12),(80,2)],[(54,24),(50,10)],[(66,24),(72,10)]): f.limb(pts,[2.4]+[1.6]*(len(pts)-1),bdk)
    for (x,y) in ((30,6),(42,2),(60,5),(92,8),(80,2),(50,9),(72,9)): f.ell(x,y,3,3,bl,flat=True); f.px(x,y,(255,240,200))
    # root legs
    f.limb([(46,84),(40,100),(30,112)],[10,9,7],bdk); f.limb([(74,84),(82,100),(92,112)],[10,9,7],bk)
    for pts in ([(34,108),(20,116)],[(40,110),(44,118)],[(88,108),(102,116)],[(84,110),(78,118)]): f.limb(pts,[3.4,1.6],bdk)
    # whip arm of vines (far side)
    f.limb([(88,46),(104,54),(110,72),(102,90),(108,104)],[8,6,4,2.6,1.6],vn)
    for (a,b,c) in (((108,62),(116,60),(110,68)),((104,84),(96,84),(102,90)),((108,96),(114,100),(106,102))): tri(f,a,b,c,th,flat=True)
    # trunk body, hunched
    f.poly([(34,34),(60,26),(86,34),(94,54),(86,80),(72,90),(48,90),(34,80),(26,54)],bk)
    for pts in ([(40,40),(38,56),(42,74)],[(52,34),(50,46)],[(70,34),(73,48)],[(82,44),(84,62),(78,78)],[(46,80),(56,86),(66,84)]): bolt(f,pts,bdk,r=.8)
    # mossy shoulders
    f.ell(32,38,13,9,ms); f.ell(88,38,12,8,ms); f.ell(60,27,12,5,ms)
    for (x,y) in ((24,36),(30,32),(38,34),(84,34),(92,36),(56,24),(64,25)): f.px(x,y,f.tone('moss',4)); f.px(x+1,y,f.tone('moss',4))
    # face: narrow slanted hollows lit amber, a crooked maw
    f.poly([(40,46),(54,50),(52,54),(42,52)],ho,flat=True,bias=-1); f.poly([(66,50),(80,46),(78,52),(68,54)],ho,flat=True,bias=-1)
    f.ell(49,51.5,1.8,1.6,am,flat=True); f.ell(71,51.5,1.8,1.6,am,flat=True)
    f.poly([(47,64),(60,61),(74,65),(71,70),(60,68),(50,70)],ho,flat=True,bias=-1)
    for x in (50,56,63,68): tri(f,(x,64),(x+1.5,67.5),(x+3,64),th,flat=True)
    # heart of amber in the chest hollow
    f.ell(60,79,7,6,ho,flat=True,bias=-1); f.ell(60,79,4.4,4,am,flat=True); f.px(59,78,(255,255,230))
    # near arm: a club of knotted wood and thorns
    f.limb([(28,44),(16,60),(18,80)],[9,8.5,9],bk); f.ell(18,90,12,11,bdk)
    for (a,b,c) in (((8,84),(0,80),(8,92)),((12,98),(6,106),(18,100)),((26,98),(30,108),(22,100)),((28,84),(36,82),(28,90)),((14,78),(10,70),(20,80))): tri(f,a,b,c,th,flat=True)
    f.limb([(22,50),(18,62)],[2,2],vn); f.limb([(84,60),(90,72),(84,82)],[2,1.6,1.4],vn)
    for (x,y) in ((38,96),(66,96),(100,70)): f.ell(x,y,1.3,2,wa,flat=True)
    im=f.render(); return halo(im,f,[(am,(255,196,74)),(bl,(255,127,168)),(wa,(143,216,255))],rad=3,amt=110)

if __name__=='__main__':
    L=lambda n: Image.open(n).convert('RGBA')
    sh=Image.new('RGBA',(124*6,124),(42,36,56,255))
    for i,(n,fn) in enumerate((('drake',drake),('cinderking',cinderking),('thornwarden',thornwarden))):
        im=fn(); im.save('nr_%s.png'%n); sh.alpha_composite(L('m_%s.png'%n),(i*248+2,2)); sh.alpha_composite(im,(i*248+126,2))
    sh.resize((sh.width*3,sh.height*3),Image.NEAREST).save('n_bossredraw.png')
