#!/usr/bin/env python3
"""Per-set picture statistics, the same measures as the reference study (mromidev/claude-animated-shorts, grade + depth + outlines reports).

usage: python3 tools/lookstats.py <label>=<dir or glob> [<label>=<dir>...]   [--json out.json]
Each frame is resized to 540x960; the caption band (60-74 % of height) is masked in every statistic, like the reference study.
Reports per-frame medians: luma percentiles (Y'), non-ink p5, HSV S, lit chroma C*ab (L* 40-85), local contrast, ink fraction,
vignette (corner/centre), shadow/highlight shares, warm/cool darks, hue-family shares, and background-vs-subject sharpness.
"""
import sys, glob, os, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

W, H = 540, 960

def load(p):
    return np.asarray(Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS), dtype=np.float64) / 255.0

def srgb2lin(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)

def lab(c):
    l = srgb2lin(c)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = l @ M.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return 116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])

def hsv(c):
    mx, mn = c.max(-1), c.min(-1); d = mx - mn
    s = np.where(mx > 1e-6, d / np.maximum(mx, 1e-6), 0)
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    h = np.zeros_like(mx)
    m = d > 1e-6
    h = np.where(m & (mx == r), ((g - b) / np.maximum(d, 1e-6)) % 6, h)
    h = np.where(m & (mx == g), (b - r) / np.maximum(d, 1e-6) + 2, h)
    h = np.where(m & (mx == b), (r - g) / np.maximum(d, 1e-6) + 4, h)
    return h * 60, s, mx

def stats(c):
    keep = np.ones((H, W), bool); keep[int(H * .60):int(H * .74), :] = False   # caption band
    Y = 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]
    dark = Y < 0.10
    thick = ndi.binary_opening(dark, np.ones((7, 7), bool))
    ink = dark & ~thick                                                          # thin dark lines = ink
    ok = keep & ~ink
    out = {}
    for p in (1, 5, 25, 50, 75, 95, 99): out[f'Y_p{p}'] = np.percentile(Y[keep], p)
    out['Y_mean'] = Y[keep].mean(); out['Y_std'] = Y[keep].std()
    out['nonink_Y_p5'] = np.percentile(Y[ok], 5)
    h, s, v = hsv(c)
    out['S_mean'] = s[keep].mean(); out['S_p50'] = np.percentile(s[keep], 50); out['S_p90'] = np.percentile(s[keep], 90)
    L, a, b = lab(c); C = np.hypot(a, b); lit = ok & (L > 40) & (L < 85)
    out['C_lit_p50'] = np.percentile(C[lit], 50) if lit.any() else 0; out['C_lit_p90'] = np.percentile(C[lit], 90) if lit.any() else 0
    hp = Y - ndi.uniform_filter(Y, 9); out['local_contrast'] = np.sqrt(np.maximum(ndi.uniform_filter(hp ** 2, 9)[keep].mean(), 0))
    out['ink_frac'] = (ink & keep).sum() / keep.sum()
    k = 80; cen = Y[H // 2 - k:H // 2 + k, W // 2 - k:W // 2 + k].mean()
    cor = np.mean([Y[:k, :k].mean(), Y[:k, -k:].mean(), Y[-k:, :k].mean(), Y[-k:, -k:].mean()])
    out['vignette_corner_over_centre'] = cor / max(cen, 1e-6)
    out['shadow_share_Y<.3'] = (Y[ok] < 0.3).mean(); out['highlight_share_Y>.7'] = (Y[ok] > 0.7).mean()
    out['black_pt_R'], out['black_pt_G'], out['black_pt_B'] = [np.percentile(c[..., i][keep], 0.5) * 255 for i in range(3)]
    sat = ok & (s > 0.25)
    fam = {'red/rose': ((h >= 330) | (h < 15)), 'orange/yellow': (h >= 15) & (h < 70), 'green': (h >= 70) & (h < 170), 'cyan/blue': (h >= 170) & (h < 255), 'violet/magenta': (h >= 255) & (h < 330)}
    for n, m in fam.items(): out['hue_' + n] = (m & sat).sum() / max(sat.sum(), 1)
    # sharpness: gradient energy of the top 22 % (usually far background) vs the middle band (subject)
    gy, gx = np.gradient(ndi.gaussian_filter(Y, 0.7)); g = np.hypot(gx, gy)
    top, mid = g[:int(H * .22)].mean(), g[int(H * .35):int(H * .60)].mean()
    out['sharp_top_over_mid'] = top / max(mid, 1e-6)
    # edge-width proxy: median 10-90 % rise width on strong edges (px @540)
    strong = (g > np.percentile(g, 97)) & keep
    out['edge_strength_p97'] = np.percentile(g[keep], 97)
    return out

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    js = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
    if js: args = [a for a in args if a != js]
    res = {}
    for a in args:
        label, pth = a.split('=', 1)
        files = sorted(glob.glob(os.path.join(pth, '*.jpg')) + glob.glob(os.path.join(pth, '*.png'))) if os.path.isdir(pth) else sorted(glob.glob(pth))
        files = [f for f in files if 'sheet' not in os.path.basename(f)]
        rows = [stats(load(f)) for f in files]
        res[label] = {k: float(np.median([r[k] for r in rows])) for k in rows[0]} | {'frames': len(rows)}
    keys = list(next(iter(res.values())).keys())
    print(f"{'metric':32s}" + ''.join(f'{l:>22s}' for l in res))
    for k in keys: print(f'{k:32s}' + ''.join(f'{res[l][k]:22.3f}' for l in res))
    if js: json.dump(res, open(js, 'w'), indent=1)

if __name__ == '__main__':
    main()
