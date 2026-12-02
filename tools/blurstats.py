#!/usr/bin/env python3
"""Background blur and background-element statistics for a set of frames.

Blur: defocus sigma from the gradient ratio at edges (re-blur with sigma0, sigma = sigma0 / sqrt(R^2 - 1); Zhuo & Sim 2011),
reported in pixels at 720 px frame width so different sizes compare (the reference study uses the same unit; R at 1080p ~ 3 x sigma720).
  bg   = band 6-30 % of the height (above the heads: the background)      subj = band 36-58 % (faces / bodies)
  'blur on' = background sigma720 > 1.2 (the reference study's threshold)
Elements (background band only): flat share (pixels in smooth areas), fine-detail share, number of big colour shapes
(> 0.6 % of the band, after a 10-colour quantisation) and of small fragments, and the mean saturation.

usage: python3 tools/blurstats.py <label>=<dir> [...]     (frames as .jpg/.png)
"""
import sys, glob
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from scipy.cluster.vq import kmeans2

S0 = 1.0

def grad(Y):
    gy, gx = np.gradient(Y)
    return np.hypot(gx, gy)

def sigma_map(Y):
    G1 = grad(ndi.gaussian_filter(Y, 0.5))
    G2 = grad(ndi.gaussian_filter(Y, np.sqrt(0.25 + S0 ** 2)))
    edges = (G1 >= ndi.maximum_filter(G1, 3)) & (G1 > 0.02)
    R = np.where(G2 > 1e-6, G1 / np.maximum(G2, 1e-6), 1)
    sig = np.where(R > 1.001, S0 / np.sqrt(np.maximum(R ** 2 - 1, 1e-6)), 9)
    return np.clip(sig, 0, 9), edges, G1

def one(path):
    im = Image.open(path).convert('RGB'); im = im.resize((540, round(540 * im.size[1] / im.size[0])), Image.LANCZOS); w0 = 540   # same scale for every source
    a = np.asarray(im, float) / 255; H, W = a.shape[:2]; k720 = 720 / w0
    Y = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    sig, edges, G1 = sigma_map(Y)
    def band(y0, y1):
        m = np.zeros_like(edges); m[int(H * y0):int(H * y1)] = True; e = edges & m
        if e.sum() < 40: return np.nan
        strong = e & (G1 > np.percentile(G1[e], 60))
        return float(np.median(sig[strong])) * k720 / 1.0
    bg, subj = band(0.06, 0.30), band(0.36, 0.58)
    top = a[int(H * .06):int(H * .30)]; Yt = Y[int(H * .06):int(H * .30)]
    loc = np.sqrt(np.maximum(ndi.uniform_filter(Yt ** 2, 9) - ndi.uniform_filter(Yt, 9) ** 2, 0))
    flat = float((loc < 0.015).mean()); detail = float((loc > 0.05).mean())
    small = np.asarray(Image.fromarray((top * 255).astype(np.uint8)).resize((120, max(20, int(120 * top.shape[0] / top.shape[1])))), float) / 255
    px = small.reshape(-1, 3); np.random.seed(2); _, lab = kmeans2(px, 10, minit='++', seed=2); lab = lab.reshape(small.shape[:2])
    big = frag = 0
    for c in range(10):
        cc, n = ndi.label(lab == c)
        if n == 0: continue
        sizes = np.bincount(cc.ravel())[1:] / lab.size
        big += int((sizes > 0.006).sum()); frag += int(((sizes > 0.0005) & (sizes <= 0.006)).sum())
    mx, mn = top.max(-1), top.min(-1); sat = float(np.where(mx > 1e-6, (mx - mn) / np.maximum(mx, 1e-6), 0).mean())
    return dict(bg_sigma720=bg, subj_sigma720=subj, flat_share=flat, detail_share=detail, big_shapes=big, small_fragments=frag, bg_saturation=sat)

def main():
    res = {}
    for arg in sys.argv[1:]:
        lab, d = arg.split('=', 1)
        fs = [f for f in sorted(glob.glob(d + '/*.jpg') + glob.glob(d + '/*.png')) if 'sheet' not in f]
        rows = [one(f) for f in fs]
        bg = np.array([r['bg_sigma720'] for r in rows]); on = bg[np.isfinite(bg)] > 1.2
        out = {k: float(np.nanmedian([r[k] for r in rows])) for k in rows[0]}
        out['blur_on_share'] = float(on.mean()) if on.size else 0
        out['bg_sigma_when_on'] = float(np.median(bg[np.isfinite(bg)][on])) if on.any() else 0
        out['bg_sigma_p90'] = float(np.nanpercentile(bg, 90))
        out['frames'] = len(rows); res[lab] = out
    keys = list(next(iter(res.values())).keys())
    print('%-18s' % 'metric' + ''.join('%12s' % l for l in res))
    for k in keys: print('%-18s' % k + ''.join('%12.3f' % res[l][k] for l in res))

if __name__ == '__main__':
    main()
