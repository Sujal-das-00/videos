// {{TITLE}} — shot plan timed to voice.mp3. Everything here is a pure function of the frame number.
// HOUSE LOOK: read STYLE.md first (reference implementation: videos/airport-esim/story.js). This starter already has every piece wired:
//   light + grade preset, continuous camera (glideFrom), per-shot ZOOM/FOVT, prop insert push-ins (INS), place-change dissolves (xfadeAt),
//   rare blur + foreground lens, edge-shaded characters (edge: 1), sunbeam tint (poolTint), calm extras that react on beats, blink on every expression swap.
// 1) voice.mp3 + script.txt here  2) python3 tools/timing.py videos/{{SLUG}}/voice.mp3 videos/{{SLUG}}/script.txt --out videos/{{SLUG}}/work
// 3) TOTAL = round(seconds * 30); one shot per phrase; size shots with node tools/zoomcalc.mjs; check with tools/shotmix.mjs + tools/camstats.mjs
// SCREEN NOTE: the camera looks toward -z, so screen-right is +x.
import { M, camFromKeys, glideFrom, idle, blinkAt, q, clamp, lerp, lerp3, ramp } from '../../engine/motion.js';
import { phoneQR, suitcaseCard } from '../airport-esim/props.js';

export const FPS = 30, TOTAL = 300, DECK = 0;
export const SHOTS = [
  { id: 'wide', a: 0, b: 119, light: 'room', loc: 'room' },
  { id: 'two', a: 120, b: 299, light: 'room', loc: 'room' },               // same place -> the camera glides in (add cut: true only on a stage change or a flash sting)
  { id: 'thumb', a: 5000, b: 5000, light: 'room', loc: 'room' },           // thumbnail still (frame 5000), not part of the video
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 2];
export const smooth = M.smooth;
export const setup = (T) => {
  T.OUTFITS.hero = { tunic: '#2a6fa5', skin: '#f1c9a0', hair: '#3a2a20', pack: '#d6a62a' };
  T.OUTFITS.friend = { tunic: '#c0504a', skin: '#f0cfae', hair: '#2b211c', dress: '#c0504a' };
  T.OUTFITS.x1 = { tunic: '#6a8a4a', skin: '#e3b88f', cap: '#3a3a3a' };
  T.OUTFITS.x2 = { tunic: '#9a5a8a', skin: '#f0cfae', hair: '#5a3a22', dress: '#9a5a8a' };
};

// ---------- light: the house preset (STYLE.md §2). Sun az/el MUST match SUN in world.js ----------
const BASE = { az: -60, el: 34, sky: '#c2d0ff', ground: '#f6d2a4', hemi: 1.9, sun: '#ffdca8', sunI: 2.5, fog: '#cfd2ea', fogNear: 15, fogFar: 260, skyTop: '#3f80d6', skyHor: '#c9d6ee', sat: 1.15, vig: 0.8, shadowExt: 16, tint: '#ffffff',
  ink: 1.0, con: 0.3, shT: '#1c1236', hiT: '#fff0d8', lift: '#160a0c', cardShade: 0.9, cardLav: '#d6ccff' };
export const LIGHTS = { room: BASE };
export const lightFor = (S) => ({ ...LIGHTS[S.light] });
const tintOf = (S) => LIGHTS[S.light].tint;

// ---------- helpers ----------
const LOCX = { room: 0 };
const A = (loc, p) => [LOCX[loc] + p[0], p[1], p[2]];
const K = (f, loc, pos, look, fov, extra = {}) => ({ f, pos: A(loc, pos), look: A(loc, look), fov, ...extra });
const mv = (f, a, b, x0, x1) => lerp(x0, x1, M.smooth(ramp(f, a, b)));
const pop = (f, a, d = 8) => M.back(ramp(f, a, a + d));
const tal = (f, a, b, seed = 0) => (f < a || f > b - 2 ? 0 : [2, 0, 3, 1, 2, 3, 0, 2, 1, 3, 2, 1][(Math.floor((f - a) / 3) + seed) % 12]);   // lip flaps on quoted lines only
const nod = (f, a, amp = 3, sp = 0.45) => q(amp * Math.sin((f - a) * sp), 0);

// ---------- cameras: keys per shot -> ZOOM (distance) + FOVT (lens) give the shot size; glideFrom joins shots; INS pushes in on props ----------
const HX = 0.6, FRX = -0.6, ZZ = -2.4;        // hero and friend stand here
const CAMS = {
  wide: [K(0, 'room', [-0.5, 1.4, 2.0], [0.0, 1.2, -3.0], 48), K(119, 'room', [0.0, 1.35, 1.6], [0.0, 1.2, -2.6], 44)],
  two: [K(120, 'room', [0.6, 1.3, 1.4], [0.0, 1.25, -2.4], 40), K(299, 'room', [0.3, 1.3, 1.0], [0.0, 1.25, -2.4], 36)],
  thumb: [K(5000, 'room', [0.0, 1.3, 1.2], [0.0, 1.25, -2.4], 40)],
};
const FOVT = { wide: 50, two: 46 };            // target lens per shot (44-54)
const KEYFOV = Object.fromEntries(Object.entries(CAMS).map(([k, ks]) => [k, ks.reduce((a, c) => a + c.fov, 0) / ks.length]));
const ZOOM = { wide: 2.4, two: 2.0, thumb: 1.5 };   // distance multipliers: tune with node tools/zoomcalc.mjs (targets: full .25-.42, medium .42-.58)
const KICKS = [];                               // [{ f, a }] 7-frame flip-shakes on impacts
const rawCam = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { creep: 0.0005, kicks: KICKS });
  if (FOVT[S.id]) c.fov *= FOVT[S.id] / KEYFOV[S.id];
  const z = ZOOM[S.id] ?? 1.6; c.pos = c.pos.map((v, i) => c.look[i] + (v - c.look[i]) * z);
  c.shadowAt = [c.look[0], 0, c.look[2]];
  const fl = (a, d, v) => (f >= a && f < a + d ? v * (1 - (f - a) / d) : 0);
  c.flash = Math.max(0, fl(-99, 4, 0.3));       // flash stings only (place changes use xfadeAt)
  return c;
};
const prevShot = (S) => SHOTS[SHOTS.indexOf(S) - 1];
// prop inserts: the camera pushes in on the prop that carries the line, holds, and eases out (never a cut)
const INS = [
  { a: 200, b: 250, loc: 'room', look: [HX + 0.5, 1.9, ZZ], off: [0.6, -0.1, 3.0], fov: 32 },      // example: the hero's phone
];
const insW = (f, I) => { const n = I.b - I.a, ri = Math.min(28, n * 0.5), ro = Math.min(26, n * 0.45); return M.smooth(ramp(f, I.a, I.a + ri)) * (1 - M.smooth(ramp(f, I.b - ro, I.b))); };
export const camAt = (f) => {
  const S = shotAt(f), c = glideFrom(rawCam, f, S, prevShot(S));
  for (const I of INS) { const w = insW(f, I); if (w <= 0) continue; const t = ramp(f, I.a, I.b), look = A(I.loc, I.look), k = 1 - 0.14 * t;
    const pos = [look[0] + I.off[0] * k + 0.1 * (t - 0.5), look[1] + I.off[1], look[2] + I.off[2] * k];
    return { ...c, pos: lerp3(c.pos, pos, w), look: lerp3(c.look, look, w), fov: lerp(c.fov, I.fov, w), roll: lerp(c.roll || 0, 0, w), shadowAt: c.shadowAt, ins: w }; }
  return c;
};
// place changes dissolve over 8 frames: list the first frame of each shot that starts in a new place
const XF = [];
export const xfadeAt = (f) => { for (const a of XF) if (f >= a && f < a + 8) return { from: a - 1, t: M.smooth((f - a + 0.5) / 8) }; return null; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// blur is rare (~13 % of frames, measured on the references): inserts 8 px; medium shots with a foreground object get a light lens (3 px, near x4)
const FGLENS = ['two'];
export const dofAt = (f) => { const S = shotAt(f), c = camAt(f); return { focus: Math.min(dist(c.pos, c.look), 60), cinf: lerp(FGLENS.includes(S.id) ? 3 : 0, 8, c.ins || 0), near: FGLENS.includes(S.id) && !(c.ins > 0.3) ? 4 : 1 }; };
export const worldAt = (f) => ({ loc: shotAt(f).loc });

// ---------- cards ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra, spec: { who, o, pos, extra } });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1] - 1.069 * s, z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
// sunbeam tint: standing in the skylight pool (world.js aims it at about 0, -2.8) = warmer and brighter; elsewhere slightly cool
const poolTint = (x, z) => { const w = Math.exp(-(((x - 0.05) / 2.1) ** 2 + ((z + 2.8) / 2.0) ** 2) / 2); return [lerp(0.97, 1.14, w), lerp(0.98, 1.06, w), lerp(1.04, 0.9, w)]; };
const BEATS = [[150, 200]];                      // frames where someone speaks: extras turn their heads toward it

const build = (f, T, depth) => {
  const S = shotAt(f), out = [], tint = tintOf(S), b = LOCX[S.loc];
  const id = (seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
  const P = (who, o, pos, extra = {}) => out.push(R(T, who, { blink: blinkAt(f, o.seed ?? 3), ...id(o.seed ?? 3), edge: 1, ...o }, [b + pos[0], pos[1], pos[2]], { tint, tintRGB: poolTint(pos[0], pos[2]), ...extra }));
  const F = (key, draw, pos, s, extra = {}) => out.push(FX(key, draw, [b + pos[0], pos[1], pos[2]], s, { tint: '#ffffff', ...extra }));
  const spark = (pos, a, s = 0.7) => { if (f >= a) F('sp' + q(((f - a) / 30) % 1, 1), (p) => T.fxSparkle(p, ((f - a) / 30) % 1), pos, s, {}); };
  // calm extras: no jiggle, slow integer head tilt, heads turn on the beats, an occasional glance
  const extras = () => { const beat = BEATS.some(([a, c]) => f >= a && f < c);
    [[-3.0, -5.5], [-2.2, -7.0], [-3.6, -8.4], [2.6, -7.4]].forEach(([x, z], i) => { const glance = (f + i * 37) % 170 < 22;
      P(['x1', 'x2'][i % 2], { seed: 20 + i, expr: i % 3 ? 'dazed' : 'smile', R: 'hang', L: i % 2 ? 'hip' : 'hang', look: beat ? 0.8 : glance ? (i % 2 ? -0.7 : 0.7) : 0, bob: 0, tilt: 0, headTilt: Math.round(1.6 * Math.sin((f + i * 17) * 0.03)) }, [x, 0, z], { s: 0.98 }); }); };
  // one object near the lens in medium shots (foreground depth), fixed in the world per shot
  const fgCase = () => { if (camAt(f).ins > 0.02) return; const m = Math.round((S.a + S.b) / 2), c = rawCam(m), fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz), ux = fx / l, uz = fz / l;
    F('fg', (p) => suitcaseCard(p), [c.pos[0] + ux * 3.3 + uz * 0.62, 1.069 * 0.7, c.pos[2] + uz * 3.3 - ux * 0.62], 0.7, { order: 3 }); };
  extras(); if (FGLENS.includes(S.id)) fgCase();
  switch (S.id) {
    case 'wide':
    case 'thumb': {
      P('hero', { seed: 5, expr: f < 60 ? 'smile' : 'grin', R: 'up', L: 'hip', headTilt: nod(f, 0, 3, 0.3), look: -0.3 }, [HX, 0, ZZ]);
      P('friend', { seed: 8, expr: 'dazed', R: 'cross', L: 'cross', look: 0.5 }, [FRX, 0, ZZ - 0.2]);
      F('qr', (p) => phoneQR(p), [HX + 0.5, 1.9, ZZ], 0.3, {});
      break; }
    case 'two': {
      P('hero', { seed: 5, expr: 'smile', R: 'up', L: 'hip', talk: tal(f, 150, 200, 2), headTilt: nod(f, 150, 4, 0.5), look: -0.3 }, [HX, 0, ZZ]);
      P('friend', { seed: 8, expr: f < 210 ? 'dazed' : 'shock', R: 'cross', L: 'cross', look: 0.5 }, [FRX, 0, ZZ - 0.2]);
      F('qr', (p) => phoneQR(p, { tick: f >= 230 }), [HX + 0.5, 1.9, ZZ], 0.3, {}); spark([HX + 0.5, 2.2, ZZ], 232, 0.8);
      break; }
  }
  if (depth === 0) {   // a shaped blink (half, shut, shut, half) covers every expression swap
    const prev = [1, 2, 3, 4].map((k) => (f - k >= 0 && shotAt(f - k).id === S.id ? build(f - k, T, 1) : null));
    return out.map((c) => { if (!c.spec) return c; let cur = c.spec.o.expr, age = -1;
      for (let k = 0; k < 4 && prev[k]; k++) { const pk = prev[k].find((x) => x.spec && x.spec.who === c.spec.who && x.spec.o.seed === c.spec.o.seed); if (!pk) break; if (pk.spec.o.expr !== cur) { age = k; break; } cur = pk.spec.o.expr; }
      return age < 0 ? c : R(T, c.spec.who, { ...c.spec.o, blink: [0.5, 1, 1, 0.5][age] }, c.spec.pos, c.spec.extra); });
  }
  return out;
};
export const actorsAt = (f, T) => build(f, T, 0);
export const fxAt = () => [];
