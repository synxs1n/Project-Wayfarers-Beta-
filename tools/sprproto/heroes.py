from px import *
def base(sc=1.0,W=80,H=112):
    f=Fig(int(round(W*sc)),int(round(H*sc)),sc); return f
def boot(f,x,y,mat,L=11,h=5,**o):  # heel at x, sole on y, toe to the right
    return f.poly([(x-3,y-h),(x+3,y-h),(x+L-3,y-2),(x+L-2,y),(x-3,y)],mat,**o)

EL={ # armour, dark armour, tabard, cape, crest, accent glow
 'earth':('#c2ad84','#8f7a55','#6f8a3c','#6a4a2c','#8fb04a','#f2b84a'),
 'fire':('#b9a39a','#84655c','#c8402a','#7a2418','#ff7a2a','#ffb23a'),
 'ice':('#c9dcee','#8fa6c4','#4f8fd0','#2f5a96','#dff6ff','#aef0ff'),
 'shadow':('#6f6a86','#48425f','#5a348f','#2a1c46','#a070f0','#c79aff')}
def knight(sc=1.0,el='earth'):
    f=base(sc); A=EL[el]
    st=f.mat('steel',A[0],'metal'); sd=f.mat('steeld',A[1],'metal'); tb=f.mat('tab',A[2]); cp=f.mat('cape',A[3])
    gd=f.mat('gold','#e8b53a','metal'); pl=f.mat('plume',A[4],'hair'); le=f.mat('leather','#5b3a26','leather'); dk=f.mat('dark','#2a2233')
    ac=f.mat('acc',A[5],'glow'); rk=f.mat('rock','#8a6a44','bone')
    f.poly([(31,40),(24,56),(20,80),(22,96),(31,92),(36,66),(38,44)],cp)
    f.poly([(21,12),(23,9),(25,12),(25,50),(21,50)],st); f.rect(17,50,13,3,gd); f.rect(21.5,53,3,7,le); f.ell(23,61.5,2,2,ac,flat=True)
    f.limb([(31,44),(25,50),(23,56)],[4.5,4,3.6],sd); f.ell(23,56,3.4,3.4,st)
    f.limb([(46,68),(50,86),(51,101)],[5.2,4.4,3.8],sd); boot(f,50,107,sd,L=11)
    f.poly([(30,41),(50,39),(54,50),(51,65),(32,66),(29,53)],st)
    f.poly([(33,60),(51,59),(52,66),(32,67)],le)
    f.poly([(34,66),(50,65),(51,82),(46,88),(40,86),(34,84)],tb)
    f.limb([(37,69),(35,86),(34,101)],[5.8,4.8,4.2],st); f.ell(35,86,4.6,4.2,st,bias=1); boot(f,33,107,st,L=12)
    f.ell(47,42,6,5,st)
    f.ell(41,24,12.5,12,st); f.poly([(29,26),(53,26),(53,30),(50,36),(33,36),(29,30)],st)
    if el=='earth':   # a crest of stone and leaf, crystals on the shoulder
        f.poly([(33,13),(30,4),(36,8)],rk); f.poly([(38,11),(38,1),(43,8)],rk); f.poly([(44,12),(48,4),(49,12)],rk)
        f.poly([(30,6),(24,4),(27,10)],pl); f.poly([(48,5),(54,5),(51,10)],pl)
    elif el=='fire': f.poly([(41,10),(36,5),(33,-1),(29,4),(24,3),(26,10),(23,14),(30,15)],pl); f.poly([(36,9),(32,5),(29,8),(31,12)],ac,flat=True)
    elif el=='ice': f.poly([(33,13),(30,2),(36,9)],pl,flat=True); f.poly([(38,11),(38,-1),(43,9)],pl,flat=True); f.poly([(44,12),(49,3),(49,12)],pl,flat=True)
    else: f.poly([(41,10),(38,2),(34,6),(28,2),(26,10),(22,12),(30,16)],pl)
    f.rect(40,11,3,6,gd)
    f.poly([(39,22),(54,21),(54,25),(39,26)],dk,flat=True,bias=-2)
    f.poly([(46,26),(54,26),(53,34),(47,35)],sd)
    f.px(49,23,f.tone('acc',3)); f.px(50,23,f.tone('acc',3)); f.px(49,24,f.tone('acc',2)); f.px(50,24,f.tone('acc',2))      # eyes lit in the element
    f.ell(33,43,7.2,6.2,st)
    if el in('earth','ice'):
        c=ac if el=='earth' else pl
        f.poly([(28,40),(26,31),(31,37)],c,flat=True); f.poly([(32,38),(33,30),(36,38)],c,flat=True)
    f.poly([(40,44),(60,41),(66,52),(63,72),(54,86),(44,74),(39,58)],gd)
    f.poly([(43,47),(58,45),(62,53),(60,70),(54,80),(47,71),(43,58)],tb)
    if el=='earth': f.poly([(45,68),(52,52),(56,60),(58,56),(61,68),(54,78)],rk); f.poly([(50,58),(52,52),(54,57)],ac,flat=True); f.poly([(57,60),(58,56),(59.5,61)],ac,flat=True)   # mountain
    elif el=='fire': f.poly([(52,50),(57,58),(55,62),(59,66),(54,76),(48,68),(50,62),(48,58)],ac,flat=True)
    elif el=='ice': f.poly([(52,50),(54,58),(60,60),(54,63),(52,74),(50,63),(45,61),(50,58)],pl,flat=True)
    else: f.ell(52.5,62,6,7,ac,flat=True); f.ell(55,60,5,6,tb)
    return glow_part(f.render(),hexrgb(A[5]),f,ac)

def face(f,cx,cy,sk,eye=(40,30,60),rx=11,ry=10.5,blush=None,brow=None):
    # three quarter head: skull, a jaw that comes forward to a chin, a small nose, one clear eye, an ear
    pid=f.ell(cx-.5,cy-.5,rx,ry,sk,soft=True)
    f.poly([(cx,cy+3),(cx+rx,cy+1),(cx+rx+.6,cy+6),(cx+rx-2.5,cy+ry+1.5),(cx+3,cy+ry+2),(cx-3,cy+ry-1)],sk,pid=pid)     # jaw and chin
    f.poly([(cx+rx-1.5,cy-1),(cx+rx+2.2,cy+3.4),(cx+rx-1,cy+4.4)],sk,pid=pid)                                              # nose
    r=f.mats[sk]['r']; ex,ey=cx+5,cy-1
    for dy in range(3): f.px(ex,ey+dy,eye); f.px(ex+1,ey+dy,eye)
    f.px(ex+2,ey+1,(250,250,255)); f.px(ex+2,ey+2,(250,250,255)); f.px(ex,ey,(255,255,255))                               # white of the eye, catchlight
    f.px(ex-1,ey-1,darker(r[1],.6,t=.2)); f.px(ex,ey-1,darker(r[1],.6,t=.2)); f.px(ex+1,ey-1,darker(r[1],.6,t=.2)); f.px(ex+2,ey-1,darker(r[1],.6,t=.2))   # lid
    f.px(cx+rx-3,cy+7,darker(r[1],.7,t=.15)); f.px(cx+rx-4,cy+7,darker(r[1],.7,t=.15)); f.px(cx+rx-5,cy+7,r[1])           # mouth
    f.px(cx+rx-1,cy+5,r[1]); f.px(cx+rx-2,cy+5,r[1])                                                                       # under the nose
    for (dx,dy) in ((-4,0),(-5,1),(-5,2),(-4,3),(-3,2)): f.px(cx+dx,cy+1+dy,r[1])                                          # ear
    f.px(cx-4,cy+2,r[3]); f.px(cx-4,cy+3,r[3])
    if blush: f.px(ex-1,ey+5,blush); f.px(ex,ey+5,blush); f.px(ex+1,ey+5,blush)
    if brow:
        for dx in range(-1,4): f.px(ex+dx,ey-3,brow)

def mage(sc=1.0):
    f=base(sc)
    rb=f.mat('robe','#2f6fd0'); rl=f.mat('robel','#63a8ee'); hr=f.mat('hair','#27326f','hair'); sk=f.mat('skin','#f2c6a0','skin')
    ht=f.mat('hat','#21479c'); gd=f.mat('gold','#e8b53a','metal'); wd=f.mat('wood','#8a5a34','wood'); orb=f.mat('orb','#7fd6ff','glow'); le=f.mat('leather','#4a3524','leather')
    wh=f.mat('white','#eef2fa')
    f.poly([(31,18),(27,40),(24,64),(27,72),(33,68),(36,44),(38,24)],hr)                     # long hair behind
    f.limb([(48,45),(56,53),(60,57)],[4.2,4.4,4.6],rb)                                      # far sleeve
    f.poly([(33,41),(48,40),(52,56),(57,101),(27,101),(30,60)],rb)                           # robe
    f.poly([(27,96),(57,96),(57.5,101),(26.5,101)],rl)
    for x in range(28,56,6): f.line(x,93,x+3,90,f.tone('robel',2)); f.line(x+3,90,x+6,93,f.tone('robel',2))   # wave trim
    f.poly([(40,50),(43,50),(46,96),(41,96)],rl,bias=-1)                                     # front panel
    boot(f,36,107,le,L=10,h=6); boot(f,47,107,le,L=10,h=6)
    f.poly([(31,60),(52,58),(52.5,63),(30.5,65)],gd)                                         # sash
    f.poly([(29,41),(41,37),(53,41),(55,48),(41,52),(28,49)],rl)                             # mantle
    f.ell(41,45,2,2,gd)
    face(f,41,26,sk,eye=(30,40,110),blush=(236,140,140),brow=(39,50,111))
    f.poly([(30,24),(31,15),(44,14),(52,18),(52,21),(46,19),(40,20),(36,26),(34,34),(30,32)],hr)   # bangs and side lock
    f.ell(41,16,18,4.6,ht)                                                                   # brim
    f.poly([(31,15),(51,15),(48,7),(53,2),(46,1),(36,6)],ht)                                 # cone, bent tip
    f.poly([(32,12.5),(50,12.5),(51,15.5),(31,15.5)],gd); f.rect(40,12,4,4,wh,flat=True,bias=1)
    # staff in the far hand, in front
    f.rect(59.5,16,2.6,91,wd)
    f.poly([(55,17),(53,10),(57,4),(60,7),(57,11),(59,16)],gd); f.poly([(66,17),(68,10),(64,4),(61,7),(64,11),(62,16)],gd)
    f.ell(60.5,9,4.2,4.2,orb,flat=True)
    f.px(59,7,(255,255,255)); f.px(60,7,(255,255,255)); f.px(59,8,(255,255,255))
    f.ell(61,58,3.2,3.2,sk,soft=True)
    f.limb([(35,45),(36,56),(44,62)],[4.6,5.2,5.8],rb); f.ell(46.5,63.5,3,3,sk,soft=True)   # near sleeve and hand
    f.poly([(40,57),(49,60),(48,67),(40,66)],rl,bias=-1)                                     # cuff
    f.ell(46.5,63.5,3,3,sk,soft=True)
    return glow_part(f.render(),(127,214,255),f,orb)

def glow_part(im,color,f,mat):
    # soft halo round the glowing part only
    a=np.array(im); H,W=a.shape[:2]; ids=[i for i,p in enumerate(f.parts) if p and p['mat']==mat]; m=np.isin(f.part,ids)
    g=np.zeros((H,W),np.float32)
    for dy in range(-3,4):
        for dx in range(-3,4):
            d=math.hypot(dx,dy)
            if d>3.3: continue
            sh=np.roll(np.roll(m,dy,0),dx,1); g=np.maximum(g,sh*(1-d/4))
    emp=a[...,3]==0; a[emp,:3]=color; a[emp,3]=(g[emp]*130).astype(np.uint8); return Image.fromarray(a,'RGBA')

def thief(sc=1.0):
    f=base(sc)
    jk=f.mat('jerkin','#6f7a3e','leather'); pn=f.mat('pants','#4a4034'); sk=f.mat('skin','#d9a074','skin'); hr=f.mat('hair','#8a4f28','hair')
    sf=f.mat('scarf','#8a54c8'); le=f.mat('leather','#5b3a26','leather'); st=f.mat('steel','#c9d3e2','metal'); bd=f.mat('band','#b8a04a'); gd=f.mat('gold','#e8b53a','metal')
    f.poly([(36,42),(26,39),(14,42),(8,48),(16,48),(24,46),(34,48)],sf)                      # scarf tail
    f.limb([(34,24),(25,30),(22,40),(24,48)],[3.5,3.6,3,1.6],hr)                             # ponytail
    f.poly([(26,50),(36,48),(38,64),(28,66)],le)                                             # pack
    # rear arm drawn back with a dagger held low
    f.poly([(22,66),(14,74),(13,72),(21,63)],st); f.limb([(46,47),(34,56),(25,62)],[4.2,3.8,3.4],jk); f.ell(24,63,3,3,sk,soft=True)
    f.limb([(48,69),(56,83),(54,100)],[5,4.4,3.8],pn); boot(f,53,107,le,L=11,h=7)            # far leg
    f.poly([(33,45),(48,42),(53,52),(50,67),(35,69),(31,57)],jk)                             # torso, leaning in
    f.poly([(35,63),(51,61),(51.5,66),(35,68.5)],le); f.rect(42,62.5,3,4,gd); f.poly([(43,48),(45,44),(47,48),(45,51)],f.mat('amber','#f2b84a','glow'),flat=True)
    f.poly([(40,46),(45,45),(48,62),(43,63)],bd,bias=-1)                                     # strap
    f.limb([(39,70),(33,85),(37,100)],[5.6,4.8,4.2],pn); boot(f,36,107,le,L=12,h=8)          # near leg, bent
    f.rect(31,84,7,2.4,le)
    f.poly([(33,42),(47,40),(50,45),(40,48),(32,47)],sf)                                     # scarf at the neck
    face(f,44,29,sk,eye=(40,70,140),brow=(110,62,30))
    f.poly([(33,28),(33,20),(40,17),(50,18),(55,22),(55,25),(47,23),(38,24),(36,31)],hr)     # hair
    f.poly([(32,21),(40,16),(51,17),(56,21),(56,24),(48,21),(39,21),(33,25)],bd)             # bandana
    f.poly([(33,22),(27,20),(25,24),(31,25)],bd)
    # near arm thrust forward with the dagger
    f.poly([(55,57),(68,52),(69,54),(57,61)],st); f.rect(53,56,3,6,gd)
    f.limb([(37,48),(43,58),(52,59)],[4.6,4.2,3.8],jk); f.poly([(46,55),(52,55),(52,63),(46,63)],le); f.ell(53.5,59,3.2,3.2,sk,soft=True)
    return f.render()

def monk(sc=1.0):
    f=base(sc)
    sk=f.mat('skin','#9a623e','skin'); pn=f.mat('pants','#c9892c'); sa=f.mat('sash','#5f7a3a'); wr=f.mat('wrap','#e8dcc0','bone'); hr=f.mat('hair','#2e2018','hair')
    bd=f.mat('bead','#f2b84a','glow'); le=f.mat('leather','#4a3020','leather'); gd=f.mat('gold','#e8b53a','metal')
    f.limb([(52,46),(60,51),(66,50)],[5.2,5,4.6],sk); f.limb([(61,51),(66,50)],[5,4.8],wr); f.ell(69,50,5,5,wr)
    f.limb([(48,71),(55,86),(55,99)],[7,6.4,5.2],pn); f.rect(51,98,9,4,wr); boot(f,54,107,le,L=11,h=5)
    f.poly([(27,43),(52,41),(57,53),(53,69),(31,70),(26,55)],sk)                             # broad bare torso
    f.poly([(28,44),(33,42),(54,63),(52,69),(47,68)],sa)
    f.poly([(30,64),(54,62),(55,71),(30,73)],sa); f.poly([(32,72),(38,72),(36,88),(31,86)],sa,bias=-1)
    f.limb([(37,72),(31,86),(31,99)],[7.6,6.8,5.6],pn); f.rect(27,98,9,4,wr); boot(f,30,107,le,L=12,h=5)
    face(f,42,26,sk,eye=(30,24,20),rx=11.5,ry=11,brow=(46,32,24))
    f.poly([(39,31),(54,30),(54,35),(50,41),(43,40),(39,36)],hr)                             # beard
    f.px(47,32,f.tone('skin',1)); f.px(48,32,f.tone('skin',1)); f.px(49,32,f.tone('skin',1))
    for i,(x,y) in enumerate([(31,42),(33,45),(36,48),(40,50),(44,50),(48,48),(51,45)]): f.ell(x,y,1.5,1.5,bd,flat=True,bias=(1 if i%2 else 0))
    for (x0,y0,x1,y1) in ((40,53,49,53),(42,59,48,59),(45,46,45,63)): f.line(x0,y0,x1,y1,f.tone('skin',1))
    f.limb([(31,46),(30,58),(39,52)],[6.4,6,5.2],sk); f.limb([(33,57),(39,52)],[5.4,5.2],wr); f.ell(41,49,5.2,5.2,wr)   # near arm, guard up
    f.line(38,47,38,52,f.tone('wrap',1)); f.line(41,46,41,52,f.tone('wrap',1)); f.line(44,47,44,51,f.tone('wrap',1))
    return f.render()

