import math, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
S=2; W,H=1200*S,630*S; HZ=int(400*S)
F=sys.argv[1]
anton=lambda n: ImageFont.truetype(F+'/Anton.ttf', n*S)
def inter(n, w='Bold'):
    f=ImageFont.truetype(F+'/Inter.ttf', n*S)
    try: f.set_variation_by_name(w)
    except Exception: pass
    return f
def lerp(a,b,t): return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))
img=Image.new('RGB',(W,H)); d=ImageDraw.Draw(img)
top,mid,low=(255,93,115),(255,150,80),(255,205,90)
for y in range(HZ):
    t=y/HZ; c=lerp(top,mid,t*1.6) if t<.6 else lerp(mid,low,(t-.6)/.4); d.line([(0,y),(W,y)],fill=c)
# sun with glow
cx,cy,r=930*S,HZ+10*S,175*S
glow=Image.new('L',(W,H),0); ImageDraw.Draw(glow).ellipse([cx-r*1.5,cy-r*1.5,cx+r*1.5,cy+r*1.5],fill=140)
glow=glow.filter(ImageFilter.GaussianBlur(60*S)); img.paste((255,240,180),(0,0),glow)
d=ImageDraw.Draw(img); d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=(255,244,200))
# sea
sea_t,sea_b=(31,182,201),(11,29,58)
for y in range(HZ,H):
    d.line([(0,y),(W,y)],fill=lerp(sea_t,sea_b,((y-HZ)/(H-HZ))**.8))
# sun reflection
for i in range(9):
    y=HZ+14*S+i*20*S; w=(150-i*13)*S
    d.rounded_rectangle([cx-w,y,cx+w,y+6*S],radius=3*S,fill=lerp((255,230,170),sea_t,i/10))
# waves
for k in range(5):
    y0=HZ+40*S+k*42*S; pts=[]
    for x in range(0,W+1,8):
        pts.append((x,y0+math.sin(x/(70*S)+k)*7*S))
    d.line(pts,fill=lerp((140,225,235),sea_b,k/6),width=3*S)
# birds
for bx,by,sz in [(640,110,18),(690,80,13),(735,125,10)]:
    bx,by,sz=bx*S,by*S,sz*S
    d.arc([bx-sz,by-sz/2,bx,by+sz/2],200,340,fill=(120,30,60),width=3*S); d.arc([bx,by-sz/2,bx+sz,by+sz/2],200,340,fill=(120,30,60),width=3*S)
# text block with shadow
txt=Image.new('RGBA',(W,H),(0,0,0,0)); t=ImageDraw.Draw(txt)
X=64*S
f=inter(22,'ExtraBold'); lab='GRUPO FLECHA  ·  MARZO 2027'
bb=t.textbbox((0,0),lab,font=f); pw=bb[2]-bb[0]+44*S
t.rounded_rectangle([X,52*S,X+pw,52*S+50*S],radius=25*S,fill=(11,29,58,235))
t.text((X+22*S,52*S+25*S),lab,font=f,fill=(255,200,80),anchor='lm')
t.text((X-4*S,118*S),'PREVIAJE',font=anton(150),fill=(255,255,255))
t.text((X-2*S,288*S),'VILLA GESELL',font=anton(104),fill=(11,29,58))
t.text((X,438*S),'Playa · Fiestas · Pool Party · Boliche exclusivo',font=inter(27,'SemiBold'),fill=(255,255,255))
# CTA
f=inter(34,'ExtraBold'); cta='¡INSCRIBITE YA!  →'
bb=t.textbbox((0,0),cta,font=f); cw=bb[2]-bb[0]+70*S; y=500*S
t.rounded_rectangle([X,y,X+cw,y+82*S],radius=41*S,fill=(255,182,39))
t.text((X+35*S,y+41*S),cta,font=f,fill=(11,29,58),anchor='lm')
sh=txt.split()[3].filter(ImageFilter.GaussianBlur(10*S))
shadow=Image.new('RGBA',(W,H),(11,29,58,0)); shadow.putalpha(sh.point(lambda v:int(v*.45)))
img=img.convert('RGBA'); img.alpha_composite(shadow,(0,6*S)); img.alpha_composite(txt)
img=img.convert('RGB').resize((1200,630),Image.LANCZOS)
img.save(sys.argv[2],quality=90)
