// "The Airport Queue vs the QR Code" (P4 eSIM) — shot plan timed to voice.mp3 (55.80 s = 1674 frames @ 30 fps). See PLAN.md. Pure functions of the frame.
// Voice (frames): 0-86 SIM counter, forty in line | 99-167 walks past with a QR code | 181-225 woman stops him | 236-291 "Sir, the line starts back there." (WOMAN) | 303-324 he smiles | 332-357 "I'm not in line." (MAN) |
// 368-393 she squints | 401-445 "Then where's your SIM card?" (WOMAN) | 456-480 taps his phone | 489-519 "Already inside." (MAN) | 531-565 but it gets weirder | 575-654 taxi, maps working | 664-742 hotel, texted mom |
// 752-850 clerk hunting for a tiny pin | 862-897 "That's not possible," (WOMAN) | 904-971 thirty-ninth in line | 982-1000 shrugs | 1008-1306 "You see, many newer phones ... turned it on when I landed." (MAN) |
// 1318-1367 "And if my phone doesn't have one?" (WOMAN) | 1379-1398 grins | 1406-1479 "Check it supports eSIM, and it's unlocked." (MAN) | 1490-1588 counter still forty in line | 1597-1668 already online, with Simclaire.
// Screen note: the camera looks toward -z, screen-right is +x.
import { M, camFromKeys, glideFrom, idle, blinkAt, q, clamp, lerp, lerp3, ramp } from '../../engine/motion.js';
import { phoneQR, phoneChip, mapCard, chatCard, toggleCard, wifiCard, lockCard, checkCard, brandCard, planeCard, pinCard, numCard, suitcaseCard, bubble, xMark, yearCard, tag, bigNum } from './props.js';

export const FPS = 30, TOTAL = 1674, DECK = 0;
export const SHOTS = [
  { id: 'hook1', cut: true, a: 0, b: 98, light: 'hall', loc: 'airport' },
  { id: 'hook2', a: 99, b: 180, light: 'hall', loc: 'airport' },
  { id: 'stop', a: 181, b: 252, light: 'hall', loc: 'airport' },
  { id: 'line', a: 253, b: 331, light: 'hall', loc: 'airport' },
  { id: 'notin', a: 332, b: 400, light: 'hall', loc: 'airport' },
  { id: 'where', a: 401, b: 455, light: 'hall', loc: 'airport' },
  { id: 'tap', a: 456, b: 530, light: 'hall', loc: 'airport' },
  { id: 'weird', a: 531, b: 574, light: 'hall', loc: 'airport' },
  { id: 'taxi', a: 575, b: 663, light: 'road', loc: 'road' },
  { id: 'hotel', a: 664, b: 751, light: 'lobby', loc: 'lobby' },
  { id: 'clerk', cut: true, a: 752, b: 861, light: 'hall', loc: 'airport' },
  { id: 'notposs', cut: true, a: 862, b: 981, light: 'hall', loc: 'airport' },
  { id: 'shrug', a: 982, b: 1025, light: 'hall', loc: 'airport' },
  { id: 'esim', a: 1026, b: 1173, light: 'hall', loc: 'airport' },
  { id: 'home', a: 1174, b: 1269, light: 'lobby', loc: 'lobby' },
  { id: 'landed', a: 1270, b: 1317, light: 'hall', loc: 'airport' },
  { id: 'ask', a: 1318, b: 1405, light: 'hall', loc: 'airport' },
  { id: 'check', a: 1406, b: 1489, light: 'hall', loc: 'airport' },
  { id: 'end1', cut: true, a: 1490, b: 1596, light: 'hall', loc: 'airport' },
  { id: 'end2', cut: true, a: 1597, b: 1673, light: 'hall', loc: 'airport' },
  { id: 'thumb', a: 5000, b: 5000, light: 'hall', loc: 'airport' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 2];
export const smooth = M.smooth;
export const setup = (T) => {
  T.OUTFITS.traveler = { tunic: '#2a6fa5', skin: '#f1c9a0', hair: '#3a2a20', pack: '#d6a62a' };
  T.OUTFITS.woman = { tunic: '#c0504a', skin: '#f0cfae', hair: '#2b211c', dress: '#c0504a' };
  T.OUTFITS.clerk = { tunic: '#f4f1ea', skin: '#e8bd94', hair: '#1e1714', apron: '#1f6a64', moustache: '#1e1714', stout: true };
  T.OUTFITS.x1 = { tunic: '#6a8a4a', skin: '#e3b88f', cap: '#3a3a3a' };
  T.OUTFITS.x2 = { tunic: '#9a5a8a', skin: '#f0cfae', hair: '#5a3a22', dress: '#9a5a8a' };
  T.OUTFITS.x3 = { tunic: '#d98a3a', skin: '#d9a67a', hair: '#1e1714', pack: '#3a8ad9' };
  T.OUTFITS.x4 = { tunic: '#4a6a9a', skin: '#ecd0b6', cap: '#d8c070', moustache: '#4a4036' };
};

// ---------- light ----------
// Premium balance: sun from the right-back (az -60, el 34; matches world.js) through skylights, cool violet fill, warm floor bounce, S-curve + violet shadows + warm highlights, vignette,
// light-aware card shading. Hall interior targets from the reference study: Y' p50 .45, vignette corner/centre .67, lit chroma p50 ~28.
const BASE = { az: -60, el: 34, sky: '#c2d0ff', ground: '#f6d2a4', hemi: 1.9, sun: '#ffdca8', sunI: 2.5, fog: '#cfd2ea', fogNear: 15, fogFar: 260, skyTop: '#3f80d6', skyHor: '#c9d6ee', sat: 1.15, vig: 0.8, shadowExt: 16, tint: '#ffffff',
  ink: 1.0, con: 0.3, shT: '#1c1236', hiT: '#fff0d8', lift: '#160a0c', cardShade: 0.9, cardLav: '#d6ccff' };
export const LIGHTS = {
  hall: BASE,
  road: { ...BASE, az: 60, el: 52, sky: '#fff3d8', ground: '#c9b07a', hemi: 1.6, sun: '#ffeec8', sunI: 2.5, fog: '#f3e4c8', fogNear: 50, fogFar: 260, skyTop: '#4f98e0', skyHor: '#f6e6c4', sat: 1.2, tint: '#fff8ea', shadowExt: 22 },
  lobby: { ...BASE, az: 40, el: 40, sky: '#ffe6c8', ground: '#d8a070', hemi: 1.75, sun: '#ffd9a8', sunI: 2.0, fog: '#fbe0c0', skyTop: '#ffd9a0', skyHor: '#ffe9c4', sat: 1.16, tint: '#fff4e4' },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });
const tintOf = (S) => LIGHTS[S.light].tint;

// ---------- helpers ----------
const LOCX = { airport: 0, road: 200, lobby: 400 };
const A = (loc, p) => [LOCX[loc] + p[0], p[1], p[2]];
const K = (f, loc, pos, look, fov, extra = {}) => ({ f, pos: A(loc, pos), look: A(loc, look), fov, ...extra });
const mv = (f, a, b, x0, x1) => lerp(x0, x1, M.smooth(ramp(f, a, b)));
const pop = (f, a, d = 8) => M.back(ramp(f, a, a + d));
const tal = (f, a, b, seed = 0) => (f < a || f > b - 2 ? 0 : [2, 0, 3, 1, 2, 3, 0, 2, 1, 3, 2, 1][(Math.floor((f - a) / 3) + seed) % 12]);
const nod = (f, a, amp = 3, sp = 0.45) => q(amp * Math.sin((f - a) * sp), 0);

// ---------- cameras. Hall layout: queue lane x~-1.5 (z -5 .. -19), SIM counter right at x=2.6 z=-6.2; the man stands at x~0.7, the woman steps in at x~-0.4 ----------
const MX = 0.7, WX = -0.5, ZZ = -2.4;
const CAMS = {
  hook1: [K(0, 'airport', [-0.6, 1.5, 6.0], [0.4, 1.8, -12], 56), K(98, 'airport', [-0.4, 1.3, 3.4], [0.5, 1.5, -12], 46)],
  hook2: [K(99, 'airport', [-1.6, 1.2, 1.4], [0.6, 1.3, -3.0], 42), K(180, 'airport', [-0.6, 1.25, 1.0], [0.4, 1.3, -2.8], 36)],
  stop: [K(181, 'airport', [-0.2, 1.3, 1.6], [0.1, 1.25, -2.4], 40), K(252, 'airport', [0.0, 1.3, 1.0], [0.1, 1.3, -2.4], 34)],
  line: [K(253, 'airport', [-0.9, 1.3, 1.0], [-0.5, 1.3, -2.4], 34), K(331, 'airport', [-0.8, 1.3, 0.4], [-0.45, 1.35, -2.4], 28)],
  notin: [K(332, 'airport', [1.4, 1.3, 0.6], [0.8, 1.3, -2.4], 32), K(400, 'airport', [0.2, 1.3, 1.2], [0.2, 1.3, -2.4], 40)],
  where: [K(401, 'airport', [-0.9, 1.3, 0.8], [-0.5, 1.35, -2.4], 30), K(455, 'airport', [-0.8, 1.3, 0.3], [-0.5, 1.35, -2.4], 26)],
  tap: [K(456, 'airport', [0.5, 1.3, 0.8], [0.8, 1.3, -2.4], 34), K(500, 'airport', [0.7, 1.25, 0.1], [0.8, 1.3, -2.4], 24), K(530, 'airport', [0.4, 1.3, 1.0], [0.3, 1.3, -2.4], 34)],
  weird: [K(531, 'airport', [0.0, 1.3, 1.2], [0.2, 1.3, -2.4], 34, { roll: -3 }), K(560, 'airport', [0.2, 1.3, 0.4], [0.2, 1.3, -2.4], 26, { roll: 4 }), K(574, 'airport', [0.4, 1.3, 1.6], [0.2, 1.3, -2.4], 38, { roll: 0 })],
  taxi: [K(575, 'road', [-2.2, 1.3, 1.4], [0.2, 1.2, -6.0], 46), K(663, 'road', [-1.2, 1.3, -1.6], [0.0, 1.2, -6.0], 34)],
  hotel: [K(664, 'lobby', [-0.8, 1.3, 1.0], [0.5, 1.2, -2.6], 42), K(751, 'lobby', [0.0, 1.3, -0.4], [0.5, 1.25, -2.6], 30)],
  clerk: [K(752, 'airport', [1.0, 1.0, 0.4], [1.7, 0.9, -4.8], 40), K(850, 'airport', [1.2, 0.9, -1.0], [1.7, 0.9, -4.8], 32), K(861, 'airport', [0.8, 1.3, 1.0], [0.0, 1.3, -2.4], 40)],
  notposs: [K(862, 'airport', [-0.9, 1.3, 1.0], [-0.5, 1.3, -2.4], 32), K(930, 'airport', [-0.3, 1.5, 3.0], [-0.8, 1.3, -9.0], 46), K(981, 'airport', [0.4, 1.3, 1.2], [0.5, 1.3, -2.4], 34)],
  shrug: [K(982, 'airport', [0.8, 1.3, 0.8], [0.7, 1.3, -2.4], 34), K(1025, 'airport', [0.6, 1.3, 0.3], [0.7, 1.3, -2.4], 28)],
  esim: [K(1026, 'airport', [0.7, 1.3, 1.0], [0.7, 1.3, -2.4], 34), K(1100, 'airport', [0.6, 1.35, 0.5], [0.7, 1.35, -2.4], 28), K(1173, 'airport', [0.2, 1.3, 1.6], [0.5, 1.3, -2.4], 40)],
  home: [K(1174, 'lobby', [-0.4, 1.3, 1.2], [0.2, 1.3, -2.6], 38), K(1269, 'lobby', [0.2, 1.3, 0.4], [0.2, 1.3, -2.6], 30)],
  landed: [K(1270, 'airport', [0.4, 1.3, 1.0], [0.6, 1.4, -2.4], 34), K(1317, 'airport', [0.6, 1.3, 0.4], [0.7, 1.3, -2.4], 28)],
  ask: [K(1318, 'airport', [-0.9, 1.3, 0.8], [-0.5, 1.35, -2.4], 30), K(1379, 'airport', [0.4, 1.3, 1.2], [0.3, 1.3, -2.4], 38), K(1405, 'airport', [0.8, 1.3, 0.5], [0.7, 1.3, -2.4], 30)],
  check: [K(1406, 'airport', [0.7, 1.3, 0.8], [0.7, 1.3, -2.4], 32), K(1489, 'airport', [0.3, 1.3, 1.6], [0.3, 1.3, -2.4], 42)],
  end1: [K(1490, 'airport', [-0.4, 1.6, 6.2], [0.4, 1.8, -12], 56), K(1596, 'airport', [0.2, 2.2, 8.4], [0.4, 1.8, -12], 62)],
  end2: [K(1597, 'airport', [-3.6, 1.2, 1.2], [-6.5, 1.0, -4.0], 44), K(1673, 'airport', [-3.0, 1.2, 0.2], [-6.5, 1.0, -4.0], 34)],
  thumb: [K(5000, 'airport', [0.7, 1.25, 0.9], [0.7, 1.25, -2.4], 36)],
};
const FOVT = { hook2: 46, stop: 46, line: 44, notin: 44, where: 46, tap: 44, weird: 46, taxi: 54, hotel: 50, clerk: 50, shrug: 46, esim: 44, home: 50, landed: 48, ask: 46, check: 44, end2: 50 };
const KEYFOV = Object.fromEntries(Object.entries(CAMS).map(([k, ks]) => [k, ks.reduce((a, c) => a + c.fov, 0) / ks.length]));
const ZOOM = { stop: 1.82, line: 1.94, notin: 1.48, where: 2.38, tap: 2.26, weird: 2.42, shrug: 2.49, esim: 2.21, ask: 1.6, check: 1.35, notposs: 1.7, clerk: 2.87, taxi: 1.91, hotel: 3.17, home: 2.55, landed: 2.9, hook2: 1.67, thumb: 1.5, end2: 1.47, hook1: 0.74, end1: 0.76 };
const KICKS = [[531, 0.05], [1008, 0.03]].map(([f, a]) => ({ f, a }));
const rawCam = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { creep: 0.0005, kicks: KICKS });
  const z = ZOOM[S.id] ?? 1.6; c.pos = c.pos.map((v, i) => c.look[i] + (v - c.look[i]) * z);
  if (FOVT[S.id]) c.fov *= FOVT[S.id] / KEYFOV[S.id]; // wider lens + longer distance: the set carries the picture
  c.shadowAt = [c.look[0], 0, c.look[2]];
  const fl = (a, d, v) => (f >= a && f < a + d ? v * (1 - (f - a) / d) : 0);
  c.flash = Math.max(fl(531, 4, 0.3), fl(1490, 4, 0.2));   // place changes use a dissolve (xfadeAt) instead of a flash
  return c;
};
const prevShot = (S) => SHOTS[SHOTS.indexOf(S) - 1];
// Inserts: the camera pushes in on the prop that carries the line, holds, and eases back out (continuous, no cut). Prop positions are the ones used in actorsAt.
const INS = [
  { a: 122, b: 170, loc: 'airport', look: [MX + 0.5, 1.9, ZZ], off: [0.60, -0.10, 2.94], fov: 30 },     // QR code on his phone
  { a: 470, b: 516, loc: 'airport', look: [MX + 0.55, 1.78, ZZ], off: [0.50, 0.00, 2.85], fov: 30 },      // the chip glowing inside the phone
  { a: 612, b: 660, loc: 'road', look: [-0.1, 1.55, -2.55], off: [0.40, 0.00, 3.04], fov: 30 },            // maps working in the taxi
  { a: 692, b: 740, loc: 'lobby', look: [1.0, 1.6, -2.55], off: [-0.40, 0.00, 3.04], fov: 30 },            // "Hi Mom!" and the heart
  { a: 790, b: 845, loc: 'airport', look: [1.45, 0.75, -4.6], off: [0.9, 0.55, 3.0], fov: 34 },        // the clerk hunting for a tiny pin
  { a: 1042, b: 1104, loc: 'airport', look: [MX + 0.4, 2.1, ZZ], off: [0.40, 0.00, 3.99], fov: 34 },       // BUILT IN
  { a: 1216, b: 1264, loc: 'lobby', look: [0.25, 2.45, -2.6], off: [0.00, 0.00, 3.61], fov: 30 },            // the SiMClaire card
  { a: 1280, b: 1316, loc: 'airport', look: [MX + 0.6, 1.58, ZZ], off: [0.40, 0.00, 2.85], fov: 30 },      // the toggle turns ON
  { a: 1446, b: 1486, loc: 'airport', look: [MX + 0.3, 2.3, ZZ], off: [0.20, 0.00, 3.80], fov: 32 },       // eSIM ✓ and the unlocked padlock
];
const insW = (f, I) => { const n = I.b - I.a, ri = Math.min(28, n * 0.5), ro = Math.min(26, n * 0.45); return M.smooth(ramp(f, I.a, I.a + ri)) * (1 - M.smooth(ramp(f, I.b - ro, I.b))); };   // slow push-in, slow pull-out (reference snap zooms top out near 6 %/f)
export const camAt = (f) => {
  const S = shotAt(f), c = glideFrom(rawCam, f, S, prevShot(S));
  for (const I of INS) { const w = insW(f, I); if (w <= 0) continue; const t = ramp(f, I.a, I.b), look = A(I.loc, I.look), k = 1 - 0.14 * t;
    const pos = [look[0] + I.off[0] * k + 0.1 * (t - 0.5), look[1] + I.off[1], look[2] + I.off[2] * k];
    return { ...c, pos: lerp3(c.pos, pos, w), look: lerp3(c.look, look, w), fov: lerp(c.fov, I.fov, w), roll: lerp(c.roll || 0, 0, w), shadowAt: c.shadowAt, ins: w }; }
  return c;
};
// place changes dissolve over 8 frames (the outgoing frame is held); the engine reads this optional export
const XF = [575, 664, 752, 1174, 1270];
export const xfadeAt = (f) => { for (const a of XF) if (f >= a && f < a + 8) return { from: a - 1, t: M.smooth((f - a + 0.5) / 8) }; return null; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// lens blur only on the intimate medium shots (reference: ~1/3 of frames, 8-14 px at 1080); wides and two-shots stay sharp
// measured on both reference sets: the background is clearly blurred on ~13 % of frames (sigma720 ~1.5-1.7 when on), so blur lives in the prop inserts;
// medium shots with a foreground suitcase get only a light lens so the suitcase near the lens goes soft while the room stays readable
const BLUR = {}; const FGLENS = ['stop', 'line', 'notin', 'tap', 'esim', 'check', 'ask'];
export const dofAt = (f) => { const S = shotAt(f), c = camAt(f); return { focus: Math.min(dist(c.pos, c.look), 60), cinf: lerp(BLUR[S.id] ?? (FGLENS.includes(S.id) ? 3 : 0), 8, c.ins || 0), near: FGLENS.includes(S.id) && !(c.ins > 0.3) ? 4 : 1 }; };
export const worldAt = (f) => ({ loc: shotAt(f).loc });

// ---------- cards ----------
// the woman exists from her entrance to the end and walks between spots, so the world stays continuous between shots
const womanPos = (f) => f < 181 ? null : f < 220 ? { x: lerp(-1.6, WX, M.smooth(ramp(f, 181, 220))), z: ZZ - 0.2, s: 1 } : f < 920 ? { x: WX, z: ZZ - 0.2, s: 1 }
  : f < 975 ? { x: mv(f, 920, 975, WX, -1.2), z: mv(f, 920, 975, ZZ - 0.2, -6.0), s: lerp(1, 0.8, ramp(f, 920, 975)) } : f < 1292 ? { x: -1.2, z: -6.0, s: 0.8 }
  : f < 1318 ? { x: mv(f, 1292, 1318, -1.2, WX), z: mv(f, 1292, 1318, -6.0, ZZ - 0.2), s: lerp(0.8, 1, ramp(f, 1292, 1318)) } : { x: WX, z: ZZ - 0.2, s: 1 };
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra, spec: { who, o, pos, extra } });
// light pools: whoever stands in a sunbeam from the skylights is warmer and brighter, everyone else slightly cool (shade)
const poolTint = (x, z) => { const g = (cx, cz, sx, sz) => Math.exp(-(((x - cx) / sx) ** 2 + ((z - cz) / sz) ** 2) / 2); const w = Math.max(g(0.05, -3.0, 2.1, 2.0), 0.75 * g(-2.4, -7.2, 2.3, 2.3));
  return [lerp(0.97, 1.14, w), lerp(0.98, 1.06, w), lerp(1.04, 0.9, w)]; };
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1] - 1.069 * s, z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });

const build = (f, T, depth) => {
  const S = shotAt(f), out = [], tint = tintOf(S), b = LOCX[S.loc];
  const id = (seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
  const P = (who, o, pos, extra = {}) => out.push(R(T, who, { blink: blinkAt(f, o.seed ?? 3), ...id(o.seed ?? 3), edge: 1, ...o }, [b + pos[0], pos[1], pos[2]], { tint, ...(S.loc === 'airport' ? { tintRGB: poolTint(pos[0], pos[2]) } : {}), ...extra }));
  const F = (key, draw, pos, s, extra = {}) => out.push(FX(key, draw, [b + pos[0], pos[1], pos[2]], s, { tint: '#ffffff', ...extra }));
  const walkPh = (a) => q(((f - a) * 0.05) % 1, 2);
  const spark = (pos, a, s = 0.7) => { if (f >= a) F('sp' + q(((f - a) / 30) % 1, 1), (p) => T.fxSparkle(p, ((f - a) / 30) % 1), pos, s, {}); };
  let hasM = false, hasW = false; const wp = womanPos(f);
  const man = (o, pos = [MX, 0, ZZ], ex = {}) => { hasM = true; P('traveler', { seed: 5, ...o }, pos, ex); };
  const woman = (o, _pos, ex = {}) => { hasW = true; if (wp) P('woman', { seed: 8, ...o }, [wp.x, 0, wp.z], { ...ex, s: wp.s }); };
  // the queue is calm (extras hold still, like the reference) but reacts on the beats: heads turn toward the argument, a few gasp at "Already inside", occasional glances
  const qExpr = (i, ff) => (ff >= 489 && ff < 535 && i % 3 === 1 ? 'shock' : ff >= 862 && ff < 905 && i % 2 === 0 ? 'shock' : ff >= 236 && ff < 296 && i % 4 === 0 ? 'stern' : i % 3 ? 'dazed' : 'pained');
  const BEATS = [[236, 291], [401, 445], [489, 520], [862, 897], [1318, 1367], [1406, 1479]];
  const queue = (n = 9, look = 0.5, joy = false, gap = 1.4) => { const w = ['x1', 'x2', 'x3', 'x4'], beat = BEATS.some(([a, c]) => f >= a && f < c);
    for (let i = 0; i < n; i++) { const glance = (f + i * 37) % 170 < 22, lk = beat && i % 5 !== 2 ? 0.8 : glance ? (i % 2 ? -0.7 : 0.7) : look * (i % 2 ? -1 : 1) * 0.4;
      P(w[i % 4], { seed: 20 + i, expr: joy ? 'nervous' : qExpr(i, f), R: 'hang', L: i % 2 ? 'hip' : 'hang', look: lk, bob: 0, tilt: 0, headTilt: Math.round(1.6 * Math.sin((f + i * 17) * 0.03)) }, [[-3.2, -1.6, 0.0][i % 3] + (i % 2 ? 0.25 : -0.1), 0, -4.2 - Math.floor(i / 3) * gap * 1.7], { s: 0.98 }); } };
  // travellers crossing the far hall (life in the background of every wide)
  const walkers = () => [[-13, 520, 0, 'x2'], [-15.5, 640, 200, 'x3'], [-18, 760, 400, 'x1']].forEach(([z, per, off, w], k) => { const t = ((f + off) % per) / per, dr = k % 2 ? -1 : 1;
    P(w, { seed: 60 + k, expr: 'neutral', R: 'hang', L: 'hang', step: q((f * 0.06 + k * 0.3) % 1, 2), bob: 0, tilt: 0, headTilt: 0, look: 0 }, [dr > 0 ? lerp(-8.5, 8.5, t) : lerp(8.5, -8.5, t), 0, z], { s: 0.95, flip: dr < 0 }); });
  // one suitcase near the lens in the blurred medium shots (foreground depth), fixed in the world per shot
  const FGS = { stop: 1, line: -1, notin: 1, tap: -1, esim: 1, check: -1, ask: 1 };
  const fgCase = () => { if (camAt(f).ins > 0.02) return; const m = Math.round((S.a + S.b) / 2), c = rawCam(m), fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz), ux = fx / l, uz = fz / l, sd = FGS[S.id];
    F('fg', (p) => suitcaseCard(p), [c.pos[0] + ux * 3.3 - uz * 0.62 * sd, 1.069 * 0.7, c.pos[2] + uz * 3.3 + ux * 0.62 * sd], 0.7, { tint: '#ffffff', order: 3 }); };
  const phoneAt = (draw, key, x, y, z, s, ex = {}) => F(key, draw, [x, y, z], s, ex);
  const HALL = S.loc === 'airport' && S.id !== 'end2' && S.id !== 'thumb';
  if (HALL) {
    queue(S.id === 'end1' ? 24 : 22, 0.6, S.id === 'clerk', 0.8); walkers(); if (FGS[S.id]) fgCase();
    if (S.id !== 'clerk') P('clerk', { seed: 3, expr: S.id === 'end1' || f > 1300 ? 'nervous' : 'smile', R: 'hip', L: 'hip', headTilt: nod(f, 10, 2, 0.2) }, [1.8, 0, -7.2], { s: 1.0 });
  }
  switch (S.id) {
    case 'hook1': {
      const t = ramp(f, 0, 98), z = lerp(-7.4, -2.6, M.smooth(t)), x = lerp(1.4, MX, M.smooth(t));
      man({ expr: 'grin', R: 'up', L: 'hip', step: f < 96 ? walkPh(0) : 0, headTilt: nod(f, 0, 3, 0.3), look: 0.2 }, [x, 0, z], { s: lerp(0.9, 1, t) });
      F('qr', (p) => phoneQR(p), [x + 0.5, 1.9, z], 0.3, {});
      break; }
    case 'hook2': {
      const x = mv(f, 99, 180, MX, MX), z = mv(f, 99, 180, -2.6, -2.4);
      man({ expr: 'grin', R: 'up', L: 'hip', step: f < 150 ? walkPh(99) * 0.5 : 0, headTilt: nod(f, 99, 3, 0.3), look: -0.3 }, [x, 0, z]);
      F('qr', (p) => phoneQR(p), [x + 0.5, 1.9, z], 0.3, {});
      spark([x + 0.2, 2.1, z], 110, 0.8);
      break; }
    case 'stop': {
      const t = ramp(f, 181, 220);
      woman({ expr: f < 205 ? 'stern' : 'stubborn', R: 'cross', L: 'cross', headTilt: nod(f, 181, 3, 0.4), look: 0.5 }, [lerp(-1.6, WX, M.smooth(t)), 0, ZZ - 0.2], { s: 1.0 });
      man({ expr: 'dazed', R: 'up', L: 'hip', look: -0.5 });
      F('qr', (p) => phoneQR(p), [MX + 0.5, 1.9, ZZ], 0.3, {});
      F('ex', (p) => T.fxExcl(p), [WX, 2.0, ZZ], 0.34 * pop(f, 215, 8), {});
      break; }
    case 'line': {
      woman({ expr: 'stern', R: 'point', L: 'hip', talk: tal(f, 236, 291, 2), headTilt: nod(f, 236, 4, 0.5), look: -0.2 }, [WX, 0, ZZ - 0.2]);
      man({ expr: f < 303 ? 'dazed' : 'smile', R: 'up', L: 'hip', headTilt: f >= 303 ? nod(f, 303, 3, 0.4) : 0, look: -0.5 });
      F('qr', (p) => phoneQR(p), [MX + 0.5, 1.9, ZZ], 0.3, {});
      break; }
    case 'notin': {
      man({ expr: 'smile', R: 'up', L: 'hip', talk: tal(f, 332, 357, 5), headTilt: nod(f, 332, 4, 0.5), look: -0.4 });
      F('qr', (p) => phoneQR(p), [MX + 0.5, 1.9, ZZ], 0.3, {});
      woman({ expr: f < 368 ? 'stubborn' : 'squint', R: 'cross', L: 'cross', headTilt: f >= 368 ? nod(f, 368, 3, 0.3) : 0, look: 0.5 }, [WX, 0, ZZ - 0.2]);
      break; }
    case 'where': {
      woman({ expr: 'squint', R: 'point', L: 'hip', talk: tal(f, 401, 445, 4), headTilt: nod(f, 401, 4, 0.5), look: -0.3 }, [WX, 0, ZZ - 0.2]);
      man({ expr: 'nervous', R: 'up', L: 'hip', look: -0.5 });
      F('qr', (p) => phoneQR(p), [MX + 0.5, 1.9, ZZ], 0.3, {});
      F('qm', (p) => T.fxQuest(p), [WX + 0.1, 2.15, ZZ - 0.2], 0.4 * pop(f, 410, 8), {});
      break; }
    case 'tap': {
      const tp = f >= 456 && f < 489, ins = f >= 470;
      woman({ expr: f < 520 ? 'squint' : 'dazed', R: 'cross', L: 'cross', look: 0.5 }, [WX, 0, ZZ - 0.2]);
      man({ expr: f < 489 ? 'grin' : 'smile', R: tp ? 'lift' : 'up', L: 'hip', talk: tal(f, 489, 519, 1), headTilt: nod(f, 489, 4, 0.5), look: -0.3 });
      F('ph', (p) => phoneChip(p, { k: 1 }), [MX + 0.55, 1.75, ZZ], ins ? 0.5 * pop(f, 470, 8) : 0, {});
      spark([MX + 0.55, 2.0, ZZ], 478, 0.9);
      break; }
    case 'weird': {
      man({ expr: f < 548 ? 'grin' : 'laugh', R: 'up', L: 'hip', headTilt: q(5 * Math.sin((f - 531) * 0.4), 0), look: 0.4 }, [MX, 0, ZZ]);
      woman({ expr: 'dazed', R: 'cheek', L: 'cross', look: 0.5 }, [WX, 0, ZZ - 0.2]);
      F('qr', (p) => phoneQR(p), [MX + 0.5, 1.9, ZZ], 0.3, {});
      F('ex', (p) => T.fxExcl(p), [MX, 2.1, ZZ], 0.36 * pop(f, 545, 8), {});
      break; }
    case 'taxi': {
      const x = mv(f, 575, 620, -2.0, -0.6);
      man({ expr: f < 628 ? 'smile' : 'relief_open', R: 'lift', L: 'hip', lift: 0.3, step: f < 622 ? walkPh(575) : 0, headTilt: nod(f, 628, 3, 0.5), look: 0.4 }, [x, 0, -2.6]);
      F('mp', (p) => mapCard(p, { tick: f >= 628 }), [x + 0.5, 1.55, -2.55], 0.34 * pop(f, 600, 8), {});
      if (f >= 628) F('tg', (p) => tag(p, 'MAPS ✓', '#fff'), [x, 2.5, -2.6], 0.4 * pop(f, 628, 8), {});
      spark([x + 0.5, 1.9, -2.5], 632, 0.7);
      break; }
    case 'hotel': {
      const rp = f >= 714;
      man({ expr: rp ? 'laugh' : 'smile', R: 'lift', L: 'hip', lift: 0.3, headTilt: nod(f, 664, 3, 0.4), look: 0.3 }, [0.5, 0, -2.6]);
      F('ch', (p) => chatCard(p, { reply: f >= 730 }), [1.0, 1.6, -2.55], 0.36 * pop(f, 676, 8), {});
      if (rp) F('hm', (p) => T.fxHeart(p, ((f - 714) / 30) % 1), [0.5, 2.0, -2.6], 0.34, {});
      break; }
    case 'clerk': {
      const dig = f < 850;
      P('clerk', { seed: 3, expr: f < 800 ? 'nervous' : 'pained', R: 'reach', L: 'reach', lift: 0.2, headTilt: nod(f, 752, 6, 0.6), look: 0.5 }, [1.7, 0, -4.8], { s: 0.95, roll: dig ? 0.3 : 0 });
      F('pn', (p) => pinCard(p), [1.3 + 0.2 * Math.sin(f * 0.3), 0.5, -4.6], 0.45, {});
      if (f >= 760) F('qm', (p) => T.fxQuest(p), [1.9, 2.1, -4.8], 0.4 * pop(f, 760, 8), {});
      break; }
    case 'notposs': {
      const idx = ramp(f, 904, 971);
      woman({ expr: f < 898 ? 'shock' : 'dazed', R: f < 898 ? 'up' : 'cross', L: 'hip', talk: tal(f, 862, 897, 6), headTilt: nod(f, 862, 4, 0.5), look: 0.4 }, [mv(f, 920, 975, WX, -1.2), 0, mv(f, 920, 975, ZZ - 0.2, -6.0)], { s: lerp(1, 0.8, ramp(f, 920, 975)) });
      man({ expr: 'smile', R: 'hip', L: 'hip', look: -0.4 });
      if (f >= 904) F('nm', (p) => numCard(p, '39TH'), [-0.6, 2.3, mv(f, 920, 975, ZZ - 0.2, -6.0)], 0.4 * pop(f, 904, 8), {});
      break; }
    case 'shrug': {
      man({ expr: 'smile', R: 'hip', L: 'hip', headTilt: q(8 * Math.sin(ramp(f, 982, 1000) * Math.PI), 0), tilt: q(3 * Math.sin(ramp(f, 982, 1000) * Math.PI), 1), look: -0.3 });
      break; }
    case 'esim': {
      const sp = f >= 1008;
      man({ expr: 'smile', R: f > 1026 ? 'lift' : 'hip', L: 'hip', talk: tal(f, 1008, 1306, 3), headTilt: nod(f, 1008, 4, 0.5), look: -0.3 });
      F('ph', (p) => phoneChip(p, { k: 1 }), [MX + 0.55, 1.75, ZZ], 0.5 * pop(f, 1034, 8), {});
      F('t1', (p) => tag(p, 'BUILT IN', '#fff'), [MX, 2.55, ZZ], 0.5 * pop(f, 1040, 8) * (f < 1100 ? 1 : 0), {});
      F('y', (p) => yearCard(p, '2018'), [MX, 2.55, ZZ], 0.45 * pop(f, 1104, 8), {});
      F('t2', (p) => tag(p, 'iPhone XS', '#ffe27a'), [MX + 0.1, 2.15, ZZ], 0.4 * pop(f, 1126, 8), {});
      break; }
    case 'home': {
      const sc = f >= 1200;
      man({ expr: 'smile', R: 'lift', L: 'hip', lift: 0.3, talk: tal(f, 1174, 1262, 2), headTilt: nod(f, 1174, 3, 0.5), look: 0.3 }, [0.2, 0, -2.6]);
      F('wf', (p) => wifiCard(p), [-0.55, 1.9, -2.5], 0.45 * pop(f, 1176, 8), {});
      F('qr', (p) => phoneQR(p, { tick: f >= 1230 }), [0.8, 1.6, -2.5], 0.36, {});
      if (f >= 1214) F('br', (p) => brandCard(p), [0.25, 2.45, -2.6], 0.42 * pop(f, 1214, 8), {});
      spark([0.8, 2.0, -2.5], 1232, 0.8);
      break; }
    case 'landed': {
      const t = ramp(f, 1272, 1304), on = f >= 1292;
      man({ expr: on ? 'grin' : 'smile', R: 'lift', L: 'hip', lift: 0.3, talk: tal(f, 1270, 1306, 7), headTilt: nod(f, 1270, 3, 0.5), look: -0.3 });
      F('pl', (p) => planeCard(p), [lerp(2.4, 0.2, M.smooth(t)), lerp(3.0, 2.4, M.smooth(t)), ZZ - 0.4], 0.5, {});
      F('tg', (p) => toggleCard(p, { on: on ? 1 : 0 }), [MX + 0.6, 1.55, ZZ], 0.34 * pop(f, 1284, 8), {});
      spark([MX + 0.6, 1.9, ZZ], 1294, 0.8);
      break; }
    case 'ask': {
      woman({ expr: f < 1379 ? 'nervous' : 'squint', R: 'point', L: 'hip', talk: tal(f, 1318, 1367, 1), headTilt: nod(f, 1318, 4, 0.5), look: -0.3 }, [WX, 0, ZZ - 0.2]);
      man({ expr: f < 1379 ? 'smile' : 'grin', R: 'hip', L: 'hip', headTilt: f >= 1379 ? nod(f, 1379, 3, 0.4) : 0, look: -0.5 });
      F('qm', (p) => T.fxQuest(p), [WX + 0.1, 2.2, ZZ - 0.2], 0.4 * pop(f, 1325, 8), {});
      break; }
    case 'check': {
      man({ expr: 'smile', R: 'up', L: 'hip', talk: tal(f, 1406, 1479, 4), headTilt: nod(f, 1406, 4, 0.5), look: -0.3 });
      woman({ expr: f < 1450 ? 'dazed' : 'relief_open', R: 'lift', L: 'hip', lift: 0.3, look: 0.5 }, [WX, 0, ZZ - 0.2]);
      F('c1', (p) => checkCard(p, 'eSIM'), [MX - 0.1, 2.5, ZZ], 0.45 * pop(f, 1416, 8), {});
      F('lk', (p) => lockCard(p, { open: f >= 1452 ? 1 : 0 }), [MX + 0.5, 2.1, ZZ], 0.4 * pop(f, 1452, 8), {});
      break; }
    case 'end1': {
      F('nm', (p) => numCard(p, 'STILL 40'), [0.6, 2.8, -3.2], 0.8 * pop(f, 1500, 10), {});
      break; }
    case 'end2': {
      man({ expr: 'grin', R: 'lift', L: 'hip', lift: 0.3, headTilt: nod(f, 1597, 3, 0.3), look: 0.4 }, [-6.5, 0.0, -4.0], { s: 1.0 });
      F('ph', (p) => mapCard(p, { tick: true }), [-6.0, 1.45, -3.95], 0.3, {});
      if (f >= 1647) F('br', (p) => brandCard(p), [-6.5, 2.5, -4.0], 0.5 * pop(f, 1647, 10), {});
      F('on', (p) => tag(p, 'ONLINE ✓', '#ffe27a'), [-6.5, 3.1, -4.0], 0.45 * pop(f, 1610, 8) * (f < 1647 ? 1 : 0), {});
      spark([-6.5, 2.1, -4.0], 1650, 1.0);
      break; }
    case 'thumb': {
      man({ expr: 'grin', R: 'up', L: 'hip', look: 0.3 }, [MX, 0, ZZ]);
      F('qr', (p) => phoneQR(p), [MX + 0.5, 1.9, ZZ], 0.34, {});
      woman({ expr: 'squint', R: 'cross', L: 'cross', look: 0.5 }, [WX, 0, ZZ - 0.2]);
      break; }
  }
  if (HALL && !['hook1', 'end1', 'clerk'].includes(S.id)) {
    if (!hasM) man({ expr: 'smile', R: 'hip', L: 'hip', look: -0.4 });
    if (!hasW) woman({ expr: 'dazed', R: 'cross', L: 'cross', look: 0.5 });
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
