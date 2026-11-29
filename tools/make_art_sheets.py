#!/usr/bin/env python3
"""검증용 시트: 50종 콘택트시트 / 모바일 140px 카드 가독성 / 보완 전후 비교"""
from PIL import Image, ImageDraw, ImageFont
import json, os, glob

ROOT='/workspace/work/mumyeongnok'
os.chdir(ROOT)

def crop34(im):
    """게임 카드(3:4, object-fit:cover, objectPosition 50% 16%)와 동일한 크롭."""
    w,h=im.size; ta=3/4
    if w/h>ta:
        nw=int(h*ta); return im.crop(((w-nw)//2,0,(w-nw)//2+nw,h))
    nh=int(w/ta); top=int((h-nh)*0.16); return im.crop((0,top,w,top+nh))

def shade(im):
    """card-shade 그라디언트(하단 어둡게) 재현."""
    w,h=im.size
    g=Image.new('L',(1,h))
    for y in range(h):
        t=y/(h-1)
        a=0 if t<0.30 else int(255*0.9*((t-0.30)/0.70)**1.4)
        g.putpixel((0,y),a)
    mask=g.resize((w,h))
    dark=Image.new('RGB',(w,h),(6,16,13))
    return Image.composite(dark,im,mask)

ids=[os.path.basename(f)[:-5] for f in sorted(glob.glob('public/art/*.webp')) if 'keyart' not in f and 'logo' not in f]
grade_order={'N':0,'R':1,'SR':2,'SSR':3,'UR':4,'LR':5,'C':6}
def key(i):
    p=i.split('_')[0]
    return (grade_order.get(p.upper(),6), i)
ids=sorted(ids,key=key)
print(len(ids))

font=None
for cand in ['/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf','/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc']:
    if os.path.exists(cand):
        font=ImageFont.truetype(cand,18); break

# 1) 50종 콘택트시트 (가로 7장 x 8행, 2:3)
W,H=240,360; cols=7
rows=(len(ids)+cols-1)//cols
sheet=Image.new('RGB',(cols*W,rows*H),(14,15,17))
for k,i in enumerate(ids):
    im=Image.open(f'public/art/{i}.webp').convert('RGB')
    w,h=im.size; ta=2/3
    if w/h>ta: nw=int(h*ta); im=im.crop(((w-nw)//2,0,(w-nw)//2+nw,h))
    else: nh=int(w/ta); top=int((h-nh)*0.10); im=im.crop((0,top,w,top+nh))
    sheet.paste(im.resize((W,H),Image.LANCZOS),((k%cols)*W,(k//cols)*H))
sheet.save('screenshots/art_50_polished_sheet.jpg',quality=88)
print('sheet50',sheet.size)

# 2) 모바일 140px 카드 테스트 (실제 카드 크롭+셰이드, 라벨 포함)
CW,CH=140,187
pad=10; cols=10
rows=(len(ids)+cols-1)//cols
lbl=22
canvas=Image.new('RGB',(cols*(CW+pad)+pad, rows*(CH+lbl+pad)+pad),(10,18,15))
d=ImageDraw.Draw(canvas)
for k,i in enumerate(ids):
    im=shade(crop34(Image.open(f'public/art/{i}.webp').convert('RGB'))).resize((CW,CH),Image.LANCZOS)
    x=pad+(k%cols)*(CW+pad); y=pad+(k//cols)*(CH+lbl+pad)
    canvas.paste(im,(x,y))
    d.text((x,y+CH+3),i.replace('_',' ')[:18],fill=(190,190,180),font=font)
canvas.save('screenshots/art_mobile_140px_test.png')
print('140px',canvas.size)

# 3) 보완 전후 비교 (지시 대상 19종) — 140px 카드 크기, 왼쪽=이전 / 오른쪽=이후
byo=['n_nasera','r_apollion','r_sekria','r_lokian','sr_anukas','sr_yorkain','ur_balkar','ur_kaiveron','n_torian',
     'ur_zerathion','ur_solaris','lr_archeon','n_molly','c_monggeul','n_korbi','r_lulu','r_pipi','sr_popo','ssr_kirion']
byo=[i for i in byo if os.path.exists(f'tools/art_prev/{i}.webp')]
VW,VH=140,187
cols=5; pad=16
rows=(len(byo)+cols-1)//cols
cellw=VW*2+10
canvas=Image.new('RGB',(cols*(cellw+pad)+pad, 40+rows*(VH+34)),(10,18,15))
d=ImageDraw.Draw(canvas)
d.text((pad,12),'무명록 카드 아트 보완 전 → 후   /   실제 카드 크기 140×187px   (왼쪽=이전, 오른쪽=이후)',fill=(235,225,195),font=font)
for k,i in enumerate(byo):
    old_im=shade(crop34(Image.open(f'tools/art_prev/{i}.webp').convert('RGB'))).resize((VW,VH),Image.LANCZOS)
    new_im=shade(crop34(Image.open(f'public/art/{i}.webp').convert('RGB'))).resize((VW,VH),Image.LANCZOS)
    x=pad+(k%cols)*(cellw+pad); y=40+(k//cols)*(VH+34)
    canvas.paste(old_im,(x,y)); canvas.paste(new_im,(x+VW+10,y))
    d.rectangle([x,y,x+VW-1,y+VH-1],outline=(90,90,90))
    d.rectangle([x+VW+10,y,x+VW+10+VW-1,y+VH-1],outline=(217,185,106))
    d.text((x,y+VH+6),i.replace('_',' '),fill=(200,200,190),font=font)
canvas.save('screenshots/art_before_after_priority.png')
print('ba',canvas.size,len(byo))
