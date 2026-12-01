// usage: node tools/camstats.mjs <video> [<video> ...]
// Camera-grammar statistics computed from story.js with the SAME maths as the reference study (mromidev/claude-animated-shorts, motion report):
// a 5x5 grid of world points on the subject plane is projected through frame f-1 and frame f, a similarity (translation, zoom, roll) is fitted,
// speed = hypot(translation px, zoom * 734) at 720x1280, smoothed with a Gaussian sigma 1.2 f. Classes: hold < 0.3, drift < 2, move >= 2 px/f.
// Hard cuts (a jump > CUT px/f) are counted and masked out of the other statistics.
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const W = 720, H = 1280, R = 734, CUT = 150;
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const basis = (c) => {
  const fwd = norm(sub(c.look, c.pos)); let right = norm(cross(fwd, [0, 1, 0])); let up = cross(right, fwd);
  const r = ((c.roll || 0) * Math.PI) / 180, cs = Math.cos(r), sn = Math.sin(r);
  const r2 = right.map((v, i) => v * cs + up[i] * sn), u2 = up.map((v, i) => -right[i] * sn + up[i] * cs);
  return { fwd, right: r2, up: u2 };
};
const project = (c, B, p) => { const d = sub(p, c.pos), z = dot(d, B.fwd) || 1e-6, t = Math.tan((c.fov * Math.PI) / 360); return [(dot(d, B.right) / z / (t * (W / H))) * (W / 2), (dot(d, B.up) / z / t) * (H / 2)]; };
const gauss = (a, s) => { const k = []; for (let i = -4; i <= 4; i++) k.push(Math.exp(-(i * i) / (2 * s * s))); const ks = k.reduce((x, y) => x + y); return a.map((_, i) => k.reduce((acc, w, j) => acc + w * a[Math.min(a.length - 1, Math.max(0, i + j - 4))], 0) / ks); };
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))] : 0; };

for (const video of process.argv.slice(2)) {
  const T = new Proxy({ OUTFITS: {} }, { get: (t, k) => (k in t ? t[k] : () => {}) });
  const s = await import(path.join(ROOT, 'videos', video, 'story.js')); if (s.setup) s.setup(T);
  const N = s.TOTAL, sp = new Array(N).fill(0), zoom = new Array(N).fill(0), roll = new Array(N).fill(0), cut = new Array(N).fill(false);
  let prev = s.camAt(0);
  for (let f = 1; f < N; f++) {
    const cur = s.camAt(f), Bp = basis(prev), Bc = basis(cur), fw = Bp.fwd;
    const dist = Math.hypot(...sub(prev.look, prev.pos)), hw = dist * Math.tan((prev.fov * Math.PI) / 360) * 0.8;
    const A = [], Bq = [];
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const p = prev.look.map((v, k) => v + Bp.right[k] * hw * (i / 2) * (W / H) + Bp.up[k] * hw * (j / 2)); A.push(project(prev, Bp, p)); Bq.push(project(cur, Bc, p)); }
    const mean = (P) => [P.reduce((x, p) => x + p[0], 0) / P.length, P.reduce((x, p) => x + p[1], 0) / P.length], ma = mean(A), mb = mean(Bq);
    let nr = 0, ni = 0, dn = 0;
    for (let k = 0; k < A.length; k++) { const za = [A[k][0] - ma[0], A[k][1] - ma[1]], zb = [Bq[k][0] - mb[0], Bq[k][1] - mb[1]]; nr += za[0] * zb[0] + za[1] * zb[1]; ni += za[0] * zb[1] - za[1] * zb[0]; dn += za[0] ** 2 + za[1] ** 2; }
    const sc = Math.hypot(nr, ni) / dn, rot = Math.atan2(ni, nr), t = [mb[0] - sc * (Math.cos(rot) * ma[0] - Math.sin(rot) * ma[1]), mb[1] - sc * (Math.sin(rot) * ma[0] + Math.cos(rot) * ma[1])];
    const tr = Math.hypot(t[0], t[1]); zoom[f] = sc - 1; roll[f] = (rot * 180) / Math.PI; sp[f] = Math.hypot(tr, (sc - 1) * R);
    if (sp[f] > CUT || Math.abs(sc - 1) > 0.25 || s.shotAt(f).id !== s.shotAt(f - 1).id && sp[f] > 60) cut[f] = true;
    prev = cur;
  }
  const keep = (f) => !(cut[f] || cut[f + 1] || cut[f - 1]);
  const sm = gauss(sp.map((v, f) => (cut[f] ? 0 : v)), 1.2);
  const ids = []; for (let f = 1; f < N; f++) if (keep(f)) ids.push(f);
  const v = ids.map((f) => sm[f]), n = v.length;
  const hold = v.filter((x) => x < 0.3).length / n, drift = v.filter((x) => x >= 0.3 && x < 2).length / n, move = v.filter((x) => x >= 2).length / n;
  // bursts: local peaks >= 6 px/f; attack / release to 10 % of peak
  const bursts = []; for (let f = 3; f < N - 3; f++) if (keep(f) && sm[f] >= 6 && sm[f] >= sm[f - 1] && sm[f] > sm[f + 1] && sm[f] === Math.max(...sm.slice(Math.max(0, f - 6), f + 7))) {
    let a = f; while (a > 0 && sm[a] > sm[f] * 0.1 && !cut[a]) a--; let r = f; while (r < N - 1 && sm[r] > sm[f] * 0.1 && !cut[r]) r++; bursts.push({ f, peak: sm[f], att: f - a, rel: r - f }); }
  // quiet-frame zoom: push-in rate where speed < 2
  const quiet = ids.filter((f) => sm[f] < 2), zq = quiet.map((f) => zoom[f] * 100), active = zq.filter((x) => Math.abs(x) >= 0.05), push = active.filter((x) => x > 0);
  const secs = N / 30, cuts = cut.filter(Boolean).length;
  const rollMoves = (() => { let c = 0, inM = false; for (let f = 1; f < N; f++) { const m = Math.abs(roll[f]) > 0.1 && !cut[f]; if (m && !inM) c++; inM = m; } return c; })();
  const out = {
    video, frames: N, seconds: +secs.toFixed(1), hardCuts: cuts, cutsPer10s: +((cuts / secs) * 10).toFixed(2), shots: s.SHOTS.length,
    holdPct: +(hold * 100).toFixed(0), driftPct: +(drift * 100).toFixed(0), movePct: +(move * 100).toFixed(0),
    medianSpeed: +pct(v, 50).toFixed(1), p90Speed: +pct(v, 90).toFixed(1),
    bursts: bursts.length, burstsPer10s: +((bursts.length / secs) * 10).toFixed(1),
    burstPeakMedian: +pct(bursts.map((b) => b.peak), 50).toFixed(1), burstAttackMedian: pct(bursts.map((b) => b.att), 50), burstReleaseMedian: pct(bursts.map((b) => b.rel), 50),
    quietZoomActivePct: +((active.length / Math.max(1, zq.length)) * 100).toFixed(0), quietPushInPct: +((push.length / Math.max(1, active.length)) * 100).toFixed(0), quietZoomMedianPctPerF: +pct(active.map(Math.abs), 50).toFixed(2),
    rollMovesPer10s: +((rollMoves / secs) * 10).toFixed(1),
  };
  console.log(JSON.stringify(out));
}
