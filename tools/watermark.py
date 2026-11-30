#!/usr/bin/env python3
"""Brand watermark (small, white, top-right):   python3 tools/watermark.py videos/<video>            -> videos/<video>/overlay.png
Composite onto look-check stills:               python3 tools/watermark.py videos/<video> --apply frames/f0100.jpg [more.jpg ...]   (writes <name>_wm.jpg next to each)

overlay.png is a transparent 1080x1920 PNG that run.mjs burns in at encode time (no re-render needed; commit it, render machines have no Python).
Layout:  [white logo]  SiMClaire
                       three-word tagline
Settings come from video.json -> "watermark": { "name": "SiMClaire", "tag": "Global connectivity, unlocked", "icon": "videos/sixty-dollar-hello/brand/icon.png",
  "x": 1024 (right edge), "y": 215 (top edge, below the Shorts/Reels top bar), "logo": 76 (px), "opacity": 0.88 }
The logo is the SiM Claire beaver icon (white beaver on a teal square) turned into a white-on-transparent mark by keying out the teal."""
import sys, os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = sys.argv[1:]
vd = args[0]
META = json.load(open(os.path.join(vd, "video.json"))) if os.path.exists(os.path.join(vd, "video.json")) else {}
WM = {"name": "SiMClaire", "tag": "Global connectivity, unlocked", "icon": "videos/sixty-dollar-hello/brand/icon.png", "x": 1024, "y": 215, "logo": 76, "opacity": 0.88}
WM.update(META.get("watermark", {}) if isinstance(META.get("watermark"), dict) else {})
W, H = 1080, 1920
S = 2  # supersample

BOLD = os.path.join(ROOT, "assets", "fonts", "LiberationSans-Bold.ttf")
REG = next((p for p in ["/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf", BOLD] if os.path.exists(p)), BOLD)


def white_logo(path, size):
    """white beaver on teal -> white on transparent (alpha from the red channel: teal ~ 50, white = 255)"""
    im = np.asarray(Image.open(path).convert("RGB")).astype(np.float32)
    a = np.clip((im[..., 0] - 70.0) / (235.0 - 70.0), 0, 1)
    out = np.dstack([np.full_like(a, 255), np.full_like(a, 255), np.full_like(a, 255), a * 255]).astype(np.uint8)
    img = Image.fromarray(out, "RGBA")
    box = img.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()
    img = img.crop(box)                                       # trim the empty teal margin so the mark sits tight
    s = size * S / max(img.size)
    return img.resize((max(1, round(img.width * s)), max(1, round(img.height * s))), Image.LANCZOS)


def build():
    L = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    logo = white_logo(os.path.join(ROOT, WM["icon"]), WM["logo"])
    f1 = ImageFont.truetype(BOLD, 36 * S); f2 = ImageFont.truetype(REG, 21 * S)
    d = ImageDraw.Draw(L)
    t1, t2 = WM["name"], WM["tag"]
    w1 = d.textlength(t1, font=f1); w2 = d.textlength(t2, font=f2)
    gap = 16 * S
    bw = logo.width + gap + max(w1, w2)
    x0 = WM["x"] * S - bw; y0 = WM["y"] * S
    ly = y0 + (logo.height - logo.height) / 2
    tx = x0 + logo.width + gap
    # text block vertically centred on the logo
    h1 = f1.getbbox("Ag")[3]; h2 = f2.getbbox("Ag")[3]; th = h1 + 4 * S + h2
    ty = y0 + (logo.height - th) / 2 - 2 * S
    L.alpha_composite(logo, (int(x0), int(ly)))
    d.text((tx, ty), t1, font=f1, fill=(255, 255, 255, 255))
    d.text((tx, ty + h1 + 4 * S), t2, font=f2, fill=(255, 255, 255, 255))
    # soft dark shadow so the white mark stays readable on pale stone and bright sky
    alpha = L.getchannel("A")
    sh = Image.new("RGBA", L.size, (20, 14, 24, 0)); sh.putalpha(alpha.filter(ImageFilter.GaussianBlur(5 * S)).point(lambda v: min(255, int(v * 0.85))))
    out = Image.alpha_composite(sh, L)
    o = out.getchannel("A").point(lambda v: int(v * WM["opacity"]))
    out.putalpha(o)
    return out.resize((W, H), Image.LANCZOS)


if "--apply" in args:
    ov = build()
    for f in args[args.index("--apply") + 1:]:
        im = Image.open(f).convert("RGBA").resize((W, H)); im.alpha_composite(ov)
        o = os.path.splitext(f)[0] + "_wm.jpg"; im.convert("RGB").save(o, quality=92); print("wrote", o)
else:
    ov = build(); out = os.path.join(vd, "overlay.png"); ov.save(out, optimize=True)
    bb = ov.getchannel("A").getbbox(); print(f"wrote {out}  (mark spans x {bb[0]}-{bb[2]}, y {bb[1]}-{bb[3]})")
