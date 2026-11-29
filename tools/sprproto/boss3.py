from px3 import *
from bosses import halo
def tri(f,a,b,c,mat,**o): return f.poly([a,b,c],mat,bevel=1.5,**o)
def bolt(f,pts,mat,r=1.1):
    for i in range(len(pts)-1): f.limb([pts[i],pts[i+1]],[r,r],mat,flat=True)
def drake():
    f=F3(240,240,sc=2,n=9)
    bl=f.mat('scale','#234f9e','hair',spec=.55,tex='scale'); bd=f.mat('scaled','#17306e','hair',spec=.4,tex='scale'); be=f.mat('belly','#9fb2cc','bone',spec=.25,tex='plates'); fin=f.mat('fin','#7fdcee','cloth',tex='fin')
    gd=f.mat('crest','#d9a436','hair',spec=.3); lt=f.mat('bolt','#ffe45a','glow'); ey=f.mat('eye','#ffe45a','glow'); vz=f.mat('visor','#0e1830'); th=f.mat('tooth','#f6f8ff','bone'); cr=f.mat('crystal','#49c8ee','glow'); sp=f.mat('spark','#f6fbff','glow')
    body=[(8,66),(11,88),(30,105),(58,109),(84,99),(93,77),(85,57),(71,45),(66,31)]; rad=[3,7.5,10.5,13,14,13.5,12.5,11.5,10.5]
    # tail fan and back fins (webbed spines), behind the body
    for (a,b) in (((9,70),(1,54)),((8,76),(-3,68)),((12,63),(13,49)),((9,86),(-1,92)),((14,98),(5,110))): f.limb([a,b],[3.2,.6],fin)
    for (a,b) in (((96,84),(112,82)),((97,92),(112,95)),((94,100),(108,108)),((86,108),(97,118)),((95,73),(108,67)),((70,116),(73,121)),((46,117),(42,121)),((90,62),(102,54))): f.limb([a,b],[3.4,.6],fin)
    f.limb(body,rad,bl)
    f.limb([(19,92),(34,100.5),(56,101.5),(74,93.5),(81.5,77),(75.5,61),(63.5,49),(58,35)],[2.6,4.8,6,6.4,6.4,6,5.4,4.8],be)       # belly plates on the inside of the coil
    f.limb([(55,54),(63,49),(70,47)],[1.6,2.4,1.2],gd)                                                                        # gold whisker fin on the neck
    # crest sweeping back over the head
    f.limb([(64,18),(50,13),(36,9)],[3.6,3,1]  ,gd); f.limb([(60,22),(46,22),(35,26)],[3,2.4,.8],gd); f.limb([(68,13),(60,6),(50,3)],[3.2,2.6,.8],gd); f.limb([(52,12),(44,16)],[2,.8],gd)
    # head: jaw under a long dark brow
    f.limb([(62,36),(84,37),(102,36)],[8,7.5,5],bl)                                                                           # snout and upper jaw
    f.limb([(70,43),(86,44),(99,42)],[4,3.6,2.4],bd)                                                                           # lower jaw
    f.poly([(71,27),(104,27),(103,35),(75,36)],vz,flat=True,bias=-3)                                                           # shadow under the brow
    bolt(f,[(77,31),(83,34.5),(88,30),(94,34.5),(98,31.5)],ey,r=1.0)
    for x in (73.5,86,97.5): f.ell(x,28.6,.9,.9,sp,flat=True,bias=3)
    for x in (80,86,92,98): tri(f,(x,38),(x+1.4,42.5),(x+2.8,38),th,flat=True,bias=3)
    f.limb([(52,27),(72,17),(92,18),(112,27)],[6,8.5,7,2],bd)                                                                  # brow plate, like a helm
    f.ell(74,17.5,2.8,2.8,gd,flat=True,bias=1); f.ell(74,17.5,1.3,1.3,vz,flat=True,bias=-3)
    f.limb([(60,41),(52,46),(50,55)],[3,2.6,.6],fin); f.limb([(60,43),(57,50)],[2.4,.6],fin)                                   # cheek fins
    bolt(f,[(21,20),(29,34),(21,41),(27,56)],lt,r=1.1); bolt(f,[(18,57),(22,66),(17,70),(21,79)],lt,r=1.0); bolt(f,[(102,44),(97,54),(105,58),(100,72)],lt,r=1.1)
    for (x,y) in ((9,32),(27,45),(116,54),(21,16)): f.ell(x,y,1.2,1.2,sp,flat=True,bias=3)
    f.poly([(84,107),(96,102),(106,108),(98,114),(86,113)],cr,bevel=2); 
    im=f.render(); return halo(im,f,[(bl,(60,130,220)),(bd,(60,130,220)),(fin,(120,220,240)),(cr,(73,200,238)),(lt,(255,228,90)),(ey,(255,228,90)),(sp,(200,230,255))],rad=5,amt=100)

def stormling():
    f=F3(160,160,sc=2,n=9)
    cl=f.mat('cloud','#56608c','cloth',spec=.15); cd=f.mat('cloudd','#3a4270','cloth'); lt=f.mat('bolt','#ffe24a','glow'); ey=f.mat('eye','#fff2a0','glow'); dk=f.mat('dark','#1c2040'); rn=f.mat('rain','#bfe0ff','glow')
    # lightning legs and arms behind
    bolt(f,[(30,50),(24,58),(31,61),(25,72)],lt,r=2.0); bolt(f,[(50,50),(57,58),(50,62),(56,72)],lt,r=2.0); bolt(f,[(40,52),(36,60),(43,63),(39,74)],lt,r=2.2)
    bolt(f,[(16,40),(9,46),(14,50),(8,58)],lt,r=1.4); bolt(f,[(64,40),(71,45),(66,50),(72,57)],lt,r=1.4)
    # the cloud: a pile of round puffs, dark underside
    pid=f.ell(40,46,24,9,cd)
    for (x,y,rx,ry) in ((26,38,13,11),(52,38,14,11),(40,30,15,13),(20,44,9,7),(60,44,10,7),(34,22,9,8),(48,23,8,7)): f.ell(x,y,rx,ry,cl)
    # angry face
    f.poly([(26,34),(37,38),(36,41),(27,39)],ey,flat=True,bias=2); f.poly([(54,34),(43,38),(44,41),(53,39)],ey,flat=True,bias=2)
    f.poly([(24,31),(38,36),(38,38),(24,34)],dk,flat=True,bias=-3); f.poly([(56,31),(42,36),(42,38),(56,34)],dk,flat=True,bias=-3)
    f.poly([(33,47),(40,44),(47,47),(46,49),(40,47),(34,49)],dk,flat=True,bias=-3)
    for (x,y) in ((14,62),(66,64),(22,70),(60,72)): f.limb([(x,y),(x-1,y+4)],[.9,.5],rn,flat=True)
    im=f.render(); return halo(im,f,[(lt,(255,226,74)),(ey,(255,242,160)),(rn,(191,224,255))],rad=5,amt=110)

if __name__=='__main__':
    L=lambda n: Image.open(n).convert('RGBA')
    d=drake(); d.save('r3_drake.png'); st=stormling(); st.save('r3_stormling.png')
    sh=Image.new('RGBA',(490+330,244),(42,36,56,255)); sh.alpha_composite(L('m_drake.png').resize((240,240),Image.NEAREST),(2,2)); sh.alpha_composite(d,(246,2))
    sh.alpha_composite(L('m_stormling.png').resize((160,160),Image.NEAREST),(492,40)); sh.alpha_composite(st,(656,40))
    sh.resize((sh.width*2,sh.height*2),Image.NEAREST).save('n_r3.png')
