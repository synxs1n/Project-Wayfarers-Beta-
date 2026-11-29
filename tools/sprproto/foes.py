from px import *
def eyeg(f,x,y,c=(20,16,30)):
    for dx in (0,1):
        for dy in (0,1,2): f.px(x+dx,y+dy,c)
    f.px(x,y,(255,255,255))
def gull():
    f=Fig(80,80); wh=f.mat('white','#eef1f6'); gr=f.mat('grey','#8f9db6'); dk=f.mat('tip','#3a4258'); bk=f.mat('beak','#f2a23a','glow'); rd=f.mat('red','#e2543a','glow')
    f.poly([(36,44),(24,10),(31,15),(38,20),(44,27),(49,42)],gr); f.poly([(24,10),(31,15),(33,21),(27,19)],dk)      # far wing up
    f.poly([(26,47),(8,49),(4,54),(12,57),(27,54)],gr); f.poly([(8,49),(4,54),(12,57),(13,52)],dk)                    # tail
    f.limb([(40,56),(41,63)],[1.2,1],bk,flat=True); f.limb([(46,56),(47,63)],[1.2,1],bk,flat=True); f.rect(39,63,5,1.6,bk,flat=True); f.rect(45,63,5,1.6,bk,flat=True)
    f.ell(40,48,17,9.5,wh); f.poly([(26,50),(54,52),(50,57),(32,57)],gr,bias=1,soft=True)                            # body, belly shade
    f.ell(57,40,7.5,7,wh)
    f.poly([(62,38),(73,42),(74,44),(62,45)],bk,flat=True); f.poly([(70,41),(74,43),(74,45),(69,45)],rd,flat=True)
    eyeg(f,59,38)
    f.poly([(30,45),(6,24),(13,29),(18,30),(24,33),(30,34),(40,40),(46,48),(36,52)],gr)                               # near wing, swept
    f.poly([(6,24),(13,29),(16,34),(10,31)],dk); f.poly([(13,29),(18,30),(22,37),(17,35)],dk,bias=1)
    for (x0,y0,x1,y1) in ((22,36,34,46),(27,36,38,46),(33,38,42,47)): f.line(x0,y0,x1,y1,f.tone('grey',1))
    return f.render()
def wolf():
    f=Fig(80,80); fu=f.mat('fur','#7f95c2','hair'); fl=f.mat('furl','#d5e4f6','hair'); fd=f.mat('furd','#51618f','hair'); ice=f.mat('ice','#aef0ff','glow'); cl=f.mat('claw','#e9eef6','bone')
    nose=(26,22,40)
    f.limb([(18,44),(9,36),(5,26)],[5,5.4,2.4],fu); f.limb([(8,33),(5,26)],[3.6,2.2],fl)                              # tail, pale tip
    f.limb([(24,52),(20,62),(23,72)],[4.4,3.4,2.8],fd); f.limb([(50,54),(54,63),(53,72)],[4,3.2,2.8],fd)              # far legs
    f.rect(21,71,7,3,cl); f.rect(51,71,7,3,cl)
    f.ell(35,47,20,10.5,fu)
    f.poly([(20,52),(52,54),(46,58),(26,57)],fl,soft=True)                                                           # belly
    for pts in ([(24,38),(27,26),(32,37)],[(32,37),(37,22),(41,36)],[(41,37),(46,28),(49,38)]): f.poly(pts,ice,flat=True)   # ice ridge
    f.limb([(28,54),(26,64),(30,72)],[5,3.8,3],fu); f.limb([(46,55),(47,64),(46,72)],[4.6,3.6,3],fu); f.rect(28,71,8,3,cl); f.rect(44,71,8,3,cl)
    f.ell(52,44,10.5,11.5,fl)                                                                                          # ruff
    f.poly([(53,27),(55,17),(61,26)],fu); f.poly([(60,28),(64,18),(68,29)],fu); f.poly([(62,27),(64,21),(66,28)],fl,flat=True)
    f.ell(61,35,9.5,8.5,fu); f.poly([(64,33),(76,37),(76,41),(70,44),(63,43)],fu); f.poly([(64,40),(75,41),(70,44),(63,43)],fl)
    f.px(75,37,nose); f.px(76,37,nose); f.px(75,38,nose); f.px(76,38,nose)
    for dx in (0,1,2):
        for dy in (0,1): f.px(63+dx,33+dy,(174,240,255))
    f.px(63,33,(255,255,255)); f.line(61,31,66,32,f.tone('furd',0))
    f.px(69,43,(255,255,255)); f.px(72,43,(255,255,255))
    return glow_ids(f.render(),f,ice,(174,240,255))
def glow_ids(im,f,mat,color):
    a=np.array(im); H,W=a.shape[:2]; ids=[i for i,p in enumerate(f.parts) if p and p['mat']==mat]; m=np.isin(f.part,ids); g=np.zeros((H,W),np.float32)
    for dy in range(-3,4):
        for dx in range(-3,4):
            d=math.hypot(dx,dy)
            if d<=3.3: g=np.maximum(g,np.roll(np.roll(m,dy,0),dx,1)*(1-d/4))
    emp=a[...,3]==0; a[emp,:3]=color; a[emp,3]=(g[emp]*120).astype(np.uint8); return Image.fromarray(a,'RGBA')
if __name__=='__main__':
    g=gull(); w=wolf(); g.save('nm_gull.png'); w.save('nm_wolf.png')
    sh=Image.new('RGBA',(340,90),(42,36,56,255)); sh.alpha_composite(Image.open('m_gull.png').convert('RGBA'),(2,5)); sh.alpha_composite(g,(84,5)); sh.alpha_composite(Image.open('m_frostwolf.png').convert('RGBA'),(170,5)); sh.alpha_composite(w,(254,5))
    sh.resize((sh.width*4,sh.height*4),Image.NEAREST).save('n_foes_4x.png')
