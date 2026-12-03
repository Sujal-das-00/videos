// usage: node videos/longyearbyen/collide.mjs   (headless, no WebGL): flags characters standing inside the plane, wing, engines, belt loader, airstairs, the hut, porch posts or the miners' crosses.
import * as st from './story.js';
const stub = new Proxy({ OUTFITS: {} }, { get: (t, k) => (k in t ? t[k] : () => {}) });
st.setup(stub);
const LOCX = { strip: 488, cem: 500, ground: 1000, main: 1500, cabin: 2000 };
// plane pose (hook / ill / wave): yaw -1.07 at (1.2,-7); local x along the nose, z across (visible side +)
const YAW = -1.07, PX = 1.2, PZ = -7.0, c = Math.cos(YAW), s = Math.sin(YAW);
const toLocal = (x, z) => { const dx = x - PX, dz = z - PZ; return [dx * c - dz * s, dx * s + dz * c]; };   // inverse of x' = px + lx*c + lz*s ; z' = pz - lx*s + lz*c
const issues = new Map();
const flag = (f, who, what) => { const k = who + '|' + what; if (!issues.has(k)) issues.set(k, [f, f, 0]); const v = issues.get(k); v[1] = f; v[2]++; };
const seg = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return [Math.hypot(x - (ax + t * dx), z - (az + t * dz)), t]; };
const inPoly = (x, z, P) => { let o = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) o = !o; } return o; };
const WING = [[1.0, 1.1], [-3.4, 8.2], [-4.5, 8.2], [-2.6, 1.1]];
for (let f = 0; f < st.TOTAL; f++) {
  const S = st.shotAt(f), L = S.loc, plane = (S.id === 'hook' || S.id === 'ill' || S.id === 'wave');
  for (const a of st.actorsAt(f, stub)) { if (!a.spec) continue; const who = a.spec.who, x = a.x - LOCX[L], z = a.z, y = a.y;
    if (plane && L === 'strip') {
      const [lx, lz] = toLocal(x, z), az = Math.abs(lz);
      if (lx > -10 && lx < 8 && az < 1.3 + 0.2 && !(who === 'sick' && y > 0.3)) flag(f, who, 'inside the fuselage');
      for (const sg of [1, -1]) { if (inPoly(lx, lz * sg, WING)) flag(f, who, 'standing in the wing'); if (Math.hypot(lx + 0.1 - 0, lz - sg * 3.0) < 0.95 && lx > -1.4 && lx < 1.4) flag(f, who, 'inside an engine'); }
      if (S.id === 'hook') { const [d, t] = seg(x, z, -1.76, -2.42, -1.76 + 3.4 * 0.877, -2.42 - 3.4 * 0.48); if (d < 0.8) flag(f, who, 'on the belt loader'); }
      if (S.id !== 'hook' && who !== 'sick') { const [d] = seg(x, z, 1.0, -1.53, 2.14, -2.16); if (d < 0.7) flag(f, who, 'on the airstairs'); }
    }
    if (L === 'cem') {
      if (x > -2.7 && x < 2.7 && z > -6.5 && z < -3.3) flag(f, who, 'inside the hut');
      if (Math.abs(x - (-0.9)) < 0.45 && Math.abs(z - (-2.85)) < 0.4) flag(f, who, 'on a porch post');
      for (const px of [-2.4, -0.9]) if (Math.hypot(x - px, z - (-2.85)) < 0.45) flag(f, who, 'bumping a porch post');
      for (let i = 0; i < 7; i++) if (Math.hypot(x - (6.2 + 0.95 * i), z - (-3.2)) < 0.45) flag(f, who, 'inside a miner cross');
    }
  }
}
// the welcome sign (letters at x -4..4, y 3.5..7.5, z -11.8) must be visible in the last shot: sample rays camera -> letters, test the obstacles in between
{ const cam = (f) => st.camAt(f), obst = [ { n: 'hut roof + sign', x0: -2.9, x1: 2.9, z0: -6.7, z1: -2.9, y1: 4.15 }, { n: 'fence', x0: -15, x1: 15, z0: -10.9, z1: -10.7, y1: 1.1 } ];
  for (let f = 1900; f <= 1956; f += 4) { const c0 = cam(f), P0 = [c0.pos[0] - 500, c0.pos[1], c0.pos[2]];
    for (const tx of [-3.6, 0, 3.6]) for (const ty of [4.3, 6.3]) { const T = [tx, ty, -11.6]; for (const o of obst) for (let t = 0.02; t < 0.98; t += 0.02) { const x = P0[0] + (T[0] - P0[0]) * t, y = P0[1] + (T[1] - P0[1]) * t, z = P0[2] + (T[2] - P0[2]) * t; if (x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1 && y < o.y1) { flag(f, 'sign letters', 'hidden by ' + o.n); break; } } } } }
for (const [k, [a, b, n]] of issues) console.log(k.padEnd(44), 'frames', a, '-', b, '(' + n + ')');
console.log(issues.size ? 'ISSUES: ' + issues.size : 'no collisions found');
