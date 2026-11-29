from heroes import *
def oren(sc=1.0):   # earth: the towering gate warden. Bucket helm, a tower shield like a door, stone crest
    f=base(sc); st=f.mat('stone','#c2ad84','metal'); sd=f.mat('stoned','#8f7a55','metal'); tb=f.mat('moss','#6f8a3c'); cp=f.mat('cape','#6a4a2c'); gd=f.mat('gold','#e8b53a','metal')
    rk=f.mat('rock','#8a6a44','bone'); ac=f.mat('amber','#f2b84a','glow'); dk=f.mat('dark','#2a2233'); le=f.mat('leather','#5b3a26','leather'); f.tex[rk]='rock'
    f.poly([(30,38),(20,56),(16,84),(20,98),(30,94),(36,64)],cp)
    f.limb([(47,68),(52,86),(53,101)],[6.4,5.4,4.6],sd); boot(f,52,107,sd,L=12,h=6)
    f.poly([(26,38),(52,36),(57,50),(53,66),(30,67),(25,52)],st); f.poly([(31,60),(53,59),(54,66),(30,67)],le)
    f.limb([(37,69),(34,86),(33,101)],[7,5.8,5],st); f.ell(34,86,5.6,5,st,bias=1); boot(f,32,107,st,L=13,h=6)
    f.poly([(28,10),(52,9),(54,30),(50,36),(31,36),(27,30)],st)                                       # flat topped bucket helm
    f.rect(27,9,27,3,sd); f.poly([(38,20),(55,19),(55,23),(38,24)],dk,flat=True,bias=-2); f.rect(45,24,2.4,11,sd)
    for x in (47,50,53): f.px(x,28,f.tone('stoned',0)); f.px(x,31,f.tone('stoned',0))
    f.px(49,21,f.tone('amber',3)); f.px(50,21,f.tone('amber',3)); f.px(49,22,f.tone('amber',2)); f.px(50,22,f.tone('amber',2))
    f.poly([(31,9),(30,1),(36,5),(40,-1),(44,5),(50,2),(50,9)],rk)                                      # crest of standing stones
    f.ell(30,42,9.5,7.5,st); f.poly([(23,39),(22,29),(28,36)],ac,flat=True); f.poly([(28,36),(30,27),(34,36)],ac,flat=True)
    f.poly([(40,40),(66,38),(69,44),(69,84),(64,92),(44,92),(40,86)],rk)                                 # tower shield
    f.poly([(40,40),(66,38),(69,44),(42,46)],gd); f.poly([(42,84),(68,82),(64,92),(44,92)],gd); f.rect(53,46,3,38,gd)
    f.poly([(47,56),(51,48),(54,55)],ac,flat=True); f.poly([(57,66),(61,58),(64,66)],ac,flat=True)
    return glow_part(f.render(),(242,184,74),f,ac)
def halden(sc=1.0):  # ice: frost wall veteran. Bear fur mantle, white beard, round shield, tall spear
    f=base(sc); st=f.mat('steel','#b9cfe4','metal'); sd=f.mat('steeld','#7d95b4','metal'); fur=f.mat('fur','#e9eef4','hair'); fd=f.mat('furd','#b9c4d2','hair'); sk=f.mat('skin','#f0c8a8','skin')
    bl=f.mat('blue','#3f7fb8'); ice=f.mat('ice','#bff2ff','glow'); wd=f.mat('wood','#7a5636','wood'); le=f.mat('leather','#5b4636','leather'); gd=f.mat('gold','#d8c27a','metal')
    f.poly([(30,44),(24,60),(24,84),(32,88),(36,66)],bl)
    f.limb([(46,68),(50,86),(51,100)],[5.6,4.8,4.2],sd); f.rect(46,96,10,5,fd); boot(f,50,107,le,L=11)
    f.poly([(29,42),(51,40),(55,52),(52,66),(31,67),(27,54)],st); f.poly([(32,60),(52,59),(53,66),(31,67)],le); f.poly([(35,66),(51,65),(52,80),(35,80)],bl)
    f.limb([(37,69),(35,86),(34,100)],[6.2,5.2,4.6],st); f.rect(29,96,11,5,fur); boot(f,33,107,le,L=12)
    face(f,42,26,sk,eye=(40,70,120),brow=(200,205,215))
    f.poly([(38,31),(54,30),(55,36),(52,44),(45,47),(40,42),(37,36)],fur)                                  # beard
    f.poly([(29,26),(30,14),(40,10),(51,13),(54,20),(54,23),(40,22),(33,24),(32,30)],st); f.rect(47,20,2.6,9,st); f.rect(29,20,26,2.4,gd)   # open helm with a nasal
    f.poly([(24,40),(30,34),(42,36),(54,35),(58,42),(54,50),(46,46),(38,52),(30,48),(24,50)],fur)          # bear fur mantle
    for (x,y) in ((27,50),(34,52),(42,50),(50,50),(56,46)): f.poly([(x-2,y-3),(x,y+3),(x+2,y-3)],fd)
    f.limb([(52,45),(58,54),(62,60)],[4.4,4,3.6],sd)
    f.rect(61.4,12,2.6,95,wd); f.poly([(62.6,2),(66.5,9),(64,14),(61,14),(58.5,9)],ice,flat=True); f.rect(60,14,5.4,2.4,gd)   # spear
    f.ell(62.6,61,3.4,3.4,st)
    f.ell(38,64,13,13,wd); f.ell(38,64,10.5,10.5,bl); f.ell(38,64,4.5,4.5,ice,flat=True); f.px(37,62,(255,255,255))   # round shield
    for a in range(0,360,45): f.px(38+9*math.cos(math.radians(a)),64+9*math.sin(math.radians(a)),f.tone('gold',3))
    return glow_part(f.render(),(191,242,255),f,ice)
def maelis(sc=1.0):  # shadow and fire: the ember cursed knight. Horned helm, long black hair, a lantern mace
    f=base(sc); st=f.mat('steel','#6b6486','metal'); sd=f.mat('steeld','#423c5c','metal'); hr=f.mat('hair','#1e1826','hair'); sk=f.mat('skin','#e8c4b4','skin'); cp=f.mat('cape','#3b2452')
    em=f.mat('ember','#ff8a2a','glow'); hn=f.mat('horn','#d8c8b0','bone'); ir=f.mat('iron','#3a3446','metal'); vi=f.mat('violet','#7a4ac8')
    f.poly([(32,40),(22,52),(16,74),(12,96),(18,92),(20,100),(26,92),(30,98),(34,70)],cp)                # tattered cape
    f.poly([(33,20),(26,36),(20,56),(18,70),(24,64),(26,72),(32,56),(36,36)],hr)                          # long hair
    f.limb([(45,68),(49,86),(50,101)],[4.4,3.8,3.4],sd); boot(f,49,107,sd,L=10)
    f.poly([(33,42),(48,40),(51,50),(48,58),(47,66),(35,67),(34,58),(31,52)],st); f.poly([(35,61),(47,60),(48,65),(34,66)],ir)
    f.poly([(35,66),(47,65),(50,84),(42,80),(34,86)],vi)                                                  # split skirt
    f.limb([(38,69),(36,86),(36,101)],[4.8,4,3.6],st); boot(f,35,107,st,L=11)
    face(f,42,27,sk,eye=(206,72,14),rx=10,ry=10,brow=(30,24,38))
    f.poly([(32,26),(33,17),(42,14),(51,17),(53,23),(46,21),(38,23),(36,31)],st)                           # open helm
    f.poly([(35,18),(28,14),(24,6),(27,0),(29,8),(34,12),(39,15)],hn); f.poly([(47,16),(52,10),(58,6),(60,0),(60,8),(56,14),(51,18)],hn)   # horns
    f.poly([(33,24),(31,36),(35,44),(37,32)],hr)
    f.ell(35,43,5.4,4.8,st); f.poly([(31,40),(29,33),(34,38)],ir)
    # lantern mace held forward
    f.limb([(37,46),(48,56),(62,54)],[3.8,3.4,3.2],sd); f.ell(63,54,3,3,st)
    f.rect(63,26,2.4,38,ir); f.poly([(58,10),(71,10),(73,14),(73,24),(70,28),(59,28),(56,24),(56,14)],ir); f.poly([(60,14),(69,14),(69,24),(60,24)],em,flat=True)
    f.rect(64,14,1.4,10,ir); f.poly([(62,6),(67,6),(66,10),(63,10)],ir); f.px(62,17,(255,240,200)); f.px(61,18,(255,240,200))
    for (x,y) in ((76,18),(54,6),(74,32)): f.px(x,y,f.tone('ember',3))
    # narrow shield on the rear arm
    f.poly([(22,46),(31,44),(33,56),(28,70),(22,60)],ir); f.poly([(25,49),(29,48),(30,56),(27,63),(25,58)],em,flat=True)
    return glow_part(f.render(),(255,138,42),f,em)
def corwin(sc=1.0):  # light: the sunward paladin. Polished white and gold, tall plume, flowing cape, mace raised
    f=base(sc); st=f.mat('white','#eef0f6','metal'); sd=f.mat('whited','#b4b8cc','metal'); gd=f.mat('gold','#f0bc3c','metal'); cp=f.mat('cape','#f6efd4'); cpd=f.mat('caped','#d8c890')
    pl=f.mat('plume','#fff0a0','hair'); sun=f.mat('sun','#fff4b0','glow'); dk=f.mat('dark','#3a3050'); bl=f.mat('blue','#3f6fd0')
    f.poly([(32,38),(22,50),(10,70),(6,92),(16,100),(26,96),(32,100),(38,66)],cp); f.poly([(24,60),(16,84),(20,96),(28,70)],cpd,soft=True)   # cape
    # mace raised in the rear hand
    f.rect(17,12,2.6,34,sd); f.ell(18.3,12,5.6,5.6,gd)
    for (dx,dy) in ((-7,0),(7,0),(0,-7),(-5,-5),(5,-5)): f.poly([(18.3+dx*.6,12+dy*.6),(18.3+dx*1.35-dy*.25,12+dy*1.35+dx*.25),(18.3+dx*1.35+dy*.25,12+dy*1.35-dx*.25)],gd)
    f.limb([(32,43),(24,42),(18.5,36)],[4.4,4,3.6],sd); f.ell(18.5,35,3.4,3.4,st)
    f.limb([(46,68),(50,86),(51,101)],[5,4.2,3.8],sd); boot(f,50,107,sd,L=11)
    f.poly([(30,41),(50,39),(54,50),(51,65),(32,66),(29,53)],st); f.poly([(33,60),(51,59),(52,66),(32,67)],gd)
    f.poly([(36,44),(48,43),(47,56),(42,60),(37,56)],gd,bias=1)                                          # sun on the breast
    f.poly([(35,66),(50,65),(52,86),(43,82),(34,88)],bl)
    f.limb([(37,69),(35,86),(34,101)],[5.6,4.6,4.2],st); f.ell(35,86,4.6,4.2,gd); boot(f,33,107,st,L=12)
    f.ell(41,24,12,11.5,st); f.poly([(30,26),(53,26),(52,31),(48,36),(34,36),(30,31)],st)
    f.poly([(40,21),(54,20),(54,24),(40,25)],dk,flat=True,bias=-2); f.rect(46,25,2.4,10,gd); f.rect(29,17,25,2.4,gd)
    f.px(49,22,(255,244,176)); f.px(50,22,(255,244,176))
    f.poly([(41,13),(44,5),(42,0),(35,0),(30,4),(30,12),(33,9),(34,15),(37,11)],pl)             # tall plume
    f.ell(33,43,7,6,gd); f.ell(47,42,5.6,4.8,gd)
    f.poly([(44,46),(62,44),(66,54),(62,70),(54,80),(46,70),(42,58)],gd); f.poly([(47,49),(60,48),(62,55),(59,68),(54,75),(49,68),(46,58)],st)   # heater shield
    f.ell(54,60,5,5,sun,flat=True)
    for a in range(0,360,45): f.line(54+6.5*math.cos(math.radians(a)),60+6.5*math.sin(math.radians(a)),54+8.5*math.cos(math.radians(a)),60+8.5*math.sin(math.radians(a)),(240,188,60))
    return glow_part(f.render(),(255,244,176),f,sun)
if __name__=='__main__':
    sh=Image.new('RGBA',(90*4+10,116),(42,36,56,255))
    for i,k in enumerate((oren,halden,maelis,corwin)): im=k(); im.save('nk_%d.png'%i); sh.alpha_composite(im,(8+i*90,2))
    sh.resize((sh.width*4,sh.height*4),Image.NEAREST).save('n_knights.png')
