#!/usr/bin/env python3
"""Ink-line width from edge-mask renders (HASH="#e" OUT=<dir> node tools/render.mjs <video> <frames>): per frame, the median run width
(min of the horizontal and vertical run length through each mask pixel) in px at 1080 wide, plus ink coverage. Reference: world lines ~3.1 px (depth jump / silhouette),
~2.2 px creases, near-constant with distance (3.4 -> 2.2 px from 6 m to 90 m); coverage of dark strokes ~1.7 % of the frame.
usage: python3 tools/edgestats.py <dir>"""
import sys, glob, numpy as np
from PIL import Image
from scipy import ndimage as ndi
def runs(m, axis):
    # run length of the True run containing each pixel, along axis
    a = m if axis == 1 else m.T
    out = np.zeros(a.shape, np.int32)
    for i in range(a.shape[0]):
        row = a[i]; d = np.diff(np.concatenate([[0], row.astype(np.int8), [0]])); st = np.where(d == 1)[0]; en = np.where(d == -1)[0]
        for s, e in zip(st, en): out[i, s:e] = e - s
    return out if axis == 1 else out.T
res = []
for f in sorted(glob.glob(sys.argv[1] + '/*.jpg')):
    im = np.asarray(Image.open(f).convert('L'), dtype=float) / 255; m = im > 0.5
    keep = np.ones_like(m); keep[int(m.shape[0] * .60):int(m.shape[0] * .74)] = True
    rx, ry = runs(m, 1), runs(m, 0); w = np.minimum(np.where(rx > 0, rx, 99), np.where(ry > 0, ry, 99))[m]
    lines = w[w < 12]
    res.append((f.split('/')[-1], m.mean() * 100, np.median(lines) if len(lines) else 0, np.percentile(lines, 25) if len(lines) else 0, np.percentile(lines, 75) if len(lines) else 0))
    print('%s  coverage %.2f %%  width median %.1f px (IQR %.1f-%.1f)' % res[-1])
print('MEDIAN width %.1f px, coverage %.2f %%' % (np.median([r[2] for r in res]), np.median([r[1] for r in res])))
