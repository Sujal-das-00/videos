// usage: node tools/zoomcalc.mjs <video> '{"shotId": targetFraction, ...}'
// For each shot: the median visible character height as a fraction of the frame (2.1 m figure at the look point, frames 30-100 % of the shot)
// and the multiplier to apply to that shot's ZOOM entry so it hits the target (new ZOOM = old ZOOM x mult). Targets: close-up >= .58, medium .42-.58,
// full .25-.42, wide .12-.25 (STYLE.md section 1). Re-run after changing FOVT, then check with tools/shotmix.mjs.
import path from 'path'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [video, json = '{}'] = process.argv.slice(2), tg = JSON.parse(json);
const T = new Proxy({ OUTFITS: {} }, { get: (t, k) => (k in t ? t[k] : () => {}) });
const s = await import(path.join(ROOT, 'videos', video, 'story.js')); if (s.setup) s.setup(T);
for (const S of s.SHOTS) { if (S.a > s.TOTAL) continue; const fl = [];
  for (let f = S.a + Math.round(0.3 * (S.b - S.a)); f <= S.b; f += 3) { const c = s.camAt(f), d = Math.hypot(...c.pos.map((x, i) => x - c.look[i])); fl.push(2.1 / (2 * d * Math.tan((c.fov * Math.PI) / 360))); }
  fl.sort((a, b) => a - b); const now = fl[fl.length >> 1];
  console.log(S.id.padEnd(10), 'fraction now', now.toFixed(2), tg[S.id] ? `target ${tg[S.id]}  ZOOM x ${(now / tg[S.id]).toFixed(2)}` : ''); }
