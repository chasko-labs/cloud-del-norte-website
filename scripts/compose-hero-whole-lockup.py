#!/usr/bin/env python3
"""Whole-lockup wordless heroes + photo integration. Geometry as authored; rendering matched to scene.
Usage: python3 scripts/compose-hero-whole-lockup.py <key>  (key in jan12 jan19 jan26 feb16)"""
import io, os, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
REPO=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAWDIR=os.path.expanduser("~/.local/state/haunting/cloud-del-norte-website/workshop-series/raw")
SVG=f"{REPO}/public/brand/franklin-mountains-wide.svg"
W,H=2560,1440
CFG={
 "jan12":dict(raw="cloud-del-norte-sa-pro-step-functions-2027-01-12.png", out="jan12-step-functions-wordless", thresh=0.35, widths=[1400,1300,1200,1100,1000,900], pad=32),
 "jan19":dict(raw="cloud-del-norte-sa-pro-redshift-2027-01-19.png", out="jan19-redshift-wordless", thresh=0.30, widths=[1400,1300,1200,1100,1000,900], pad=48),
 "jan26":dict(raw="cloud-del-norte-sa-pro-amazon-connect-2027-01-26.png", out="jan26-connect-wordless", thresh=0.40, widths=[1300,1200,1100,1000,900,800], pad=32),
 "feb16":dict(raw="cloud-del-norte-sa-pro-bedrock-capstone-2027-02-16.png", out="feb16-bedrock-wordless", thresh=0.35, widths=[1400,1300,1200,1100,1000,900], pad=32),
}
def raster(w):
    png=subprocess.run(["rsvg-convert","-w",str(w),SVG],check=True,capture_output=True).stdout
    return Image.open(io.BytesIO(png)).convert("RGBA")
def build(key):
    c=CFG[key]
    raw=Image.open(f"{RAWDIR}/{c['raw']}").convert("RGB").resize((W,H),Image.LANCZOS)
    a=np.asarray(raw,float)/255.0
    lum=0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
    mask=lum>c["thresh"]
    pick=None
    for w in c["widths"]:
        lk=raster(w); lw,lh=lk.size
        x0,y0=W-lw-c["pad"],H-lh-c["pad"]
        if x0<0 or y0<0: continue
        alpha=np.asarray(lk.split()[3])>127
        ay,ax=np.nonzero(alpha)
        ov=int(mask[ay+y0,ax+x0].sum())
        print(key,"w",w,"box",[x0,y0,x0+lw,y0+lh],"ov",ov,flush=True)
        if ov==0:
            pick=(w,lk,x0,y0); break
    assert pick, f"{key}: no width passes"
    w,lk,x0,y0=pick
    lw,lh=lk.size
    art=np.asarray(lk)
    alpha=(art[...,3:].astype(float)/255.0)
    rgb=art[...,:3].astype(float)
    floor=np.array([8,8,34],float)
    isdark=np.repeat((rgb.mean(axis=2,keepdims=True)<70),3,axis=2)
    mount=np.where(isdark,floor+(rgb-floor)*0.4,rgb)
    xs=np.linspace(1,0.55,lw)[None,:,None]
    mount=np.where(isdark,mount*np.repeat(xs,3,axis=2)+np.array([30,18,70],float)*(1-np.repeat(xs,3,axis=2))*0.35,mount)
    am=alpha[...,0]>0.5
    rim=np.zeros_like(am,float)
    for cx in range(lw):
        col=np.nonzero(am[:,cx])[0]
        if len(col): rim[max(0,col[0]-1):col[0]+2,cx]=1.0
    rim3=np.repeat(rim[...,None],3,axis=2)
    lav=np.array([200,180,245],float)
    mount=np.where((rim3>0)&isdark,mount*0.4+lav*0.6,mount)
    rng=np.random.default_rng(7)
    grain=rng.normal(0,5.0,size=(lh,lw,1))
    g=np.dstack([mount,(alpha*255)])+np.dstack([np.repeat(grain,3,axis=2)*np.repeat(alpha,3,axis=2),np.zeros_like(alpha)])
    lkG=Image.fromarray(g.clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
    shadow=Image.new("RGBA",(W,H),(0,0,0,0))
    ImageDraw.Draw(shadow).rectangle([x0-24,y0+lh-36,x0+lw+24,y0+lh+28],fill=(0,0,0,170))
    base=raw.convert("RGBA")
    base.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(30)))
    base.alpha_composite(lkG,(x0,y0))
    bg=np.asarray(raw,float); la=np.asarray(lkG.convert("RGB"),float)
    f=np.asarray(lkG.split()[3],float)/255.0
    fade=np.ones((lh,1)); fade[-70:,:]=np.linspace(1,0.2,70)[:,None]
    wgt=f*fade
    bg[y0:y0+lh,x0:x0+lw]=(1-wgt[...,None])*bg[y0:y0+lh,x0:x0+lw]+wgt[...,None]*la
    hero=Image.fromarray(bg.clip(0,255).astype(np.uint8))
    OUT=f"{REPO}/review/wordless/{c['out']}.webp"
    PRE=f"{REPO}/review/wordless/{c['out']}-750px.webp"
    q=80
    while q>=10:
        hero.save(OUT,"WEBP",quality=q,method=6)
        if __import__("os").path.getsize(OUT)<=310*1024: break
        q-=5
    hero.resize((750,422),Image.LANCZOS).save(PRE,"WEBP",quality=80,method=6)
    print(key,"done",OUT,os.path.getsize(OUT),"q",q,flush=True)
if __name__=="__main__":
    build(sys.argv[1])
