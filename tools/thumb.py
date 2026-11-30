#!/usr/bin/env python3
"""Compose the thumbnail: engine still + bold hook text.  python3 tools/thumb.py <frame.jpg> <out.png> "DON'T|TIP!" ["IN JAPAN"] """
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
src, out, text = sys.argv[1], sys.argv[2], sys.argv[3]
im = Image.open(src).convert("RGB").resize((1080, 1920), Image.LANCZOS)
# soft top gradient so the text reads on any sky
g = Image.new("L", (1080, 1920), 0); d = ImageDraw.Draw(g)
for y in range(0, 760): d.line([(0, y), (1080, y)], fill=int(150 * (1 - y / 760) ** 1.6))
im = Image.composite(Image.new("RGB", im.size, (20, 8, 30)), im, g)
import os, glob
F = next((f for f in [os.path.expanduser("~/.fonts/s/Satoshi_Black.otf"), *glob.glob("/usr/share/fonts/**/*Bold*.ttf", recursive=True)] if os.path.exists(f)), None)
lines = text.split("|")
d = ImageDraw.Draw(im)
size = 360
while size > 80 and max(d.textlength(l, font=ImageFont.truetype(F, size)) for l in lines) > 900: size -= 6
font = ImageFont.truetype(F, size); y = 40
for i, l in enumerate(lines):
    w = d.textlength(l, font=font); x = (1080 - w) / 2
    col = "#ffe23a" if i == 0 else "#ffffff"
    for dx, dy in [(0, 0)]:
        d.text((x, y), l, font=font, fill=col, stroke_width=22, stroke_fill="#1a0f1c")
    d.text((x, y), l, font=font, fill=col, stroke_width=0)
    y += int(size * 1.0)
# small tag
tag = ImageFont.truetype(F, 74); t = sys.argv[4] if len(sys.argv) > 4 else "IN JAPAN"; w = d.textlength(t, font=tag)
x0, y0 = (1080 - w) / 2 - 40, y + 14
d.rounded_rectangle([x0, y0, x0 + w + 80, y0 + 112], 30, fill="#e2453c", outline="#1a0f1c", width=8)
d.text((x0 + 40, y0 + 12), t, font=tag, fill="#ffffff")
im.save(out, quality=95)
print(out, im.size)
