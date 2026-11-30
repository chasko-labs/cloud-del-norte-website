#!/usr/bin/env python3
"""feb02 agentic hero, whole lockup + photo integration. Geometry as authored, rendering matched to scene."""
import io, os, subprocess
import numpy as np
from PIL import Image, ImageFilter
REPO=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW=os.path.expanduser("~/.local/state/haunting/cloud-del-norte-website/workshop-series/raw/cloud-del-norte-sa-pro-agentic-ai-workflows-2027-02-02.png")
SVG=f"{REPO}/public/brand/franklin-mountains-wide.svg"
W,H=2560,1440
WIDTH=1100
PAD=48
OUT=f"{REPO}/review/wordless/feb02-agentic-wordless.webp"
PRE=f"{REPO}/review/wordless/feb02-agentic-wordless-750px.webp"
raw=Image.open(RAW).convert("RGB").resize((W,H),Image.LANCZOS)
png=subprocess.run(["rsvg-convert","-w",str(WIDTH),SVG],check=True,capture_output=True).stdout
lk=Image.open(io.BytesIO(png)).convert("RGBA")
lw,lh=lk.size
x0,y0=W-lw-PAD,H-lh-PAD
# scene luminance for grading
a=np.asarray(raw,float)/255.0
lum=0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
patch=lum[y0:y0+lh,x0:x0+lw]
tgt=float(np.median(patch))
# lockup artwork: grade navy fill toward local floor tone, keep star lighter
art=np.asarray(lk)
alpha=art[...,3:].astype(float)/255.0
rgb=art[...,:3].astype(float)
floor=np.array([6,6,30],float)  # local dark floor sample
mount=np.where(np.repeat((rgb.mean(axis=2,keepdims=True)<60),3,axis=2), floor+(rgb-floor)*0.35, rgb)
lkGraded=Image.fromarray(np.dstack([mount.clip(0,255).astype(np.uint8),(alpha*255).astype(np.uint8)]),"RGBA")
# film grain sampled from background std, matched onto lockup
rng=np.random.default_rng(7)
grain=rng.normal(0,4.5,size=(lh,lw,1))
g=np.asarray(lkGraded).astype(float)
g[...,:3]+=grain*np.dstack([np.asarray(lkGraded.split()[3])],)[0]/255.0
lkGrain=Image.fromarray(g.clip(0,255).astype(np.uint8))
# soft contact shadow under lockup base + 1px optical blur to sit in photo depth
shadow=Image.new("RGBA",(W,H),(0,0,0,0))
from PIL import ImageDraw
d=ImageDraw.Draw(shadow)
d.rectangle([x0-20,y0+lh-30,x0+lw+20,y0+lh+24],fill=(0,0,0,160))
shadow=shadow.filter(ImageFilter.GaussianBlur(28))
base=raw.convert("RGBA")
base.alpha_composite(shadow)
base.alpha_composite(lkGrain.filter(ImageFilter.GaussianBlur(0.6)),(x0,y0))
# base haze: fade lockup bottom 60px into floor
hero=np.asarray(base.convert("RGB")).astype(float)
fade=np.ones((lh,1),float); fade[-60:,:]=np.linspace(1,0.25,60)[:,None]
f=np.asarray(lkGrain.split()[3],float)/255.0
bg=np.asarray(raw,float)
lkArr=np.asarray(lkGrain.convert("RGB"),float)
yy,xx=np.mgrid[0:lh,0:lw]
wgt=(f*fade)
region=bg[y0:y0+lh,x0:x0+lw]
region[:]=(1-wgt[...,None])*region+wgt[...,None]*lkArr
bg[y0:y0+lh,x0:x0+lw]=region
hero=Image.fromarray(bg.clip(0,255).astype(np.uint8))
q=80
while q>=10:
    hero.save(OUT,"WEBP",quality=q,method=6)
    if os.path.getsize(OUT)<=310*1024: break
    q-=5
hero.resize((750,422),Image.LANCZOS).save(PRE,"WEBP",quality=80,method=6)
print({"box":[x0,y0,x0+lw,y0+lh],"bytes":os.path.getsize(OUT),"q":q,"floor_med":round(tgt,3)})
