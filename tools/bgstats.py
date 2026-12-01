#!/usr/bin/env python3
"""Background-design statistics for a set of frames: palette structure (k-means, 6 colours), colourfulness, how complementary the two strongest hues are,
brightness structure top/middle/bottom thirds, corner darkening, sky/top-third chroma, and fine-detail density (share of pixels with local contrast).
usage: python3 tools/bgstats.py <label>=<dir> [...]"""
import sys, glob, os, colorsys
import numpy as np
from PIL import Image
from scipy.cluster.vq import kmeans2
from scipy import ndimage as ndi
def load(p): return np.asarray(Image.open(p).convert('RGB').resize((270, 480), Image.LANCZOS), float) / 255
def hsv(c):
    mx, mn = c.max(-1), c.min(-1); d = mx - mn; s = np.where(mx > 1e-6, d / np.maximum(mx, 1e-6), 0); r, g, b = c[..., 0], c[..., 1], c[..., 2]
    h = np.zeros_like(mx); m = d > 1e-6
    h = np.where(m & (mx == r), ((g - b) / np.maximum(d, 1e-6)) % 6, h); h = np.where(m & (mx == g), (b - r) / np.maximum(d, 1e-6) + 2, h); h = np.where(m & (mx == b), (r - g) / np.maximum(d, 1e-6) + 4, h)
    return h * 60, s, mx
def one(c):
    H, W = c.shape[:2]; px = c.reshape(-1, 3); np.random.seed(1)
    cen, lab = kmeans2(px, 6, minit='++', seed=1); share = np.bincount(lab, minlength=6) / len(lab)
    h, s, v = hsv(cen[None])[0][0], hsv(cen[None])[1][0], hsv(cen[None])[2][0]
    order = np.argsort(-share); chroma = [i for i in order if s[i] > 0.3 and v[i] > 0.25]
    comp = 0.0
    if len(chroma) >= 2:
        d = abs(h[chroma[0]] - h[chroma[1]]); d = min(d, 360 - d); comp = d
    hue_all, sat_all, val_all = hsv(c)
    Y = 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]
    third = [Y[:H // 3].mean(), Y[H // 3:2 * H // 3].mean(), Y[2 * H // 3:].mean()]
    topS = sat_all[:H // 3].mean()
    k = 30; cor = np.mean([Y[:k, :k].mean(), Y[:k, -k:].mean(), Y[-k:, :k].mean(), Y[-k:, -k:].mean()]) / max(Y[H // 2 - k:H // 2 + k, W // 2 - k:W // 2 + k].mean(), 1e-6)
    hp = Y - ndi.uniform_filter(Y, 7); detail = (np.sqrt(ndi.uniform_filter(hp ** 2, 7)) > 0.03).mean()
    nhue = len([i for i in range(6) if s[i] > 0.3 and share[i] > 0.04])
    return dict(colourful_clusters=nhue, top2_hue_gap=comp, top_third_Y=third[0], mid_third_Y=third[1], bottom_third_Y=third[2], top_third_S=topS, corner_over_centre=cor, detail_share=detail,
                dominant_S=float((s[order[:3]] * share[order[:3]]).sum() / share[order[:3]].sum()), darkest_cluster_Y=float(min(0.2126 * cen[i][0] + 0.7152 * cen[i][1] + 0.0722 * cen[i][2] for i in range(6))))
res = {}
for a in sys.argv[1:]:
    lab, d = a.split('=', 1); fs = [f for f in sorted(glob.glob(d + '/*.jpg')) if 'sheet' not in f]; rows = [one(load(f)) for f in fs]
    res[lab] = {k: float(np.median([r[k] for r in rows])) for k in rows[0]} | {'frames': len(rows)}
ks = list(next(iter(res.values())).keys()); print('%-22s' % 'metric' + ''.join('%14s' % l for l in res))
for k in ks: print('%-22s' % k + ''.join('%14.3f' % res[l][k] for l in res))
