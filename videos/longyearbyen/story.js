// Longyearbyen — shot plan timed to voice.mp3 (65.23 s = 1957 f @ 30 fps). Everything here is a pure function of the frame number. See PLAN.md.
// Voice (frames): 0-97 the dead catch a flight | 98-177 what's under the snow | 178-233 TOURIST "illegal to die" | 245-308 ROLF "burying is the problem" | 319-381 TOURIST "polish that shovel" |
// 392-419 ROLF "every morning" | 430-543 weirder / flown out | 555-639 whole life, still leave by plane | 649-713 coffin legroom | 724-766 wild part | 774-901 seven graves 1918 |
// 913-1051 1998 scientists | 1062-1167 ground never thaws | 1176-1230 giant freezer | 1239-1325 barely rot, frozen | 1338-1377 germs | 1388-1476 since 1950 warmer |
// 1486-1580 TOURIST "dream" | 1591-1676 ROLF "no work is best news" | 1687-1788 catch a flight, sleeps on | 1800-1872 shovel spotless | 1884-1949 This is Longyearbyen, Norway.
// SCREEN NOTE: the camera looks toward -z, so screen-right is +x. look < 0 = gaze toward screen-left.
// STAGING (cemetery): Rolf's hut is BEHIND the cast (GRAVEDIGGER sign on the roof, "GRAVES DUG: 0" board), so he is introduced by the picture. The seven miners' crosses are a row to the left (x -4.5 .. -10.2).
import { M, camFromKeys, glideFrom, idle, blinkAt, q, clamp, lerp, lerp3, ramp } from '../../engine/motion.js';
import { coffinCard, trolleyCard, wheelchairCard, helmetCard, vialCard, germCard, iceCard, thermoCard, nameTag, birdCard, shovelCard, suitcaseCard, postCard, brochureCard, dreamCard } from './props.js';

export const FPS = 30, TOTAL = 1957, DECK = 0;
export const SHOTS = [
  { id: 'hook', cut: true, a: 0, b: 97, light: 'dusk', loc: 'strip' },
  { id: 'snow', a: 98, b: 177, light: 'dusk', loc: 'cem' },
  { id: 'two1', a: 178, b: 244, light: 'dusk', loc: 'cem' },
  { id: 'two2', a: 245, b: 318, light: 'dusk', loc: 'cem' },
  { id: 'polish', a: 319, b: 429, light: 'dusk', loc: 'cem' },
  { id: 'ill', a: 430, b: 554, light: 'dusk', loc: 'strip' },
  { id: 'wave', a: 555, b: 648, light: 'dusk', loc: 'strip' },
  { id: 'cabin', cut: true, a: 649, b: 723, light: 'gold', loc: 'cabin' },
  { id: 'wild', cut: true, a: 724, b: 773, light: 'eerie', loc: 'cem' },
  { id: 'seven', a: 774, b: 912, light: 'eerie', loc: 'cem' },
  { id: 'dig', a: 913, b: 1061, light: 'eerie', loc: 'cem' },
  { id: 'thaw', cut: true, a: 1062, b: 1175, light: 'night', loc: 'ground' },
  { id: 'freezer', a: 1176, b: 1238, light: 'night', loc: 'ground' },
  { id: 'frozen', a: 1239, b: 1337, light: 'night', loc: 'ground' },
  { id: 'germs', a: 1338, b: 1387, light: 'night', loc: 'ground' },
  { id: 'warm', cut: true, a: 1388, b: 1485, light: 'warm', loc: 'main' },
  { id: 'dream', cut: true, a: 1486, b: 1590, light: 'gold', loc: 'cem' },
  { id: 'rolf', a: 1591, b: 1686, light: 'gold', loc: 'cem' },
  { id: 'sleep', a: 1687, b: 1799, light: 'blue', loc: 'cem' },
  { id: 'shovel', a: 1800, b: 1883, light: 'blue', loc: 'cem' },
  { id: 'sign', a: 1884, b: 1956, light: 'blue', loc: 'cem' },
  { id: 'thumb', a: 5000, b: 5000, light: 'dusk', loc: 'cem' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 2];
export const smooth = M.smooth;
export const setup = (T) => {
  T.OUTFITS.tourist = { tunic: '#f2c230', skin: '#f5c9a0', cap: '#e2453c', pack: '#3a6fb8' };              // bright yellow parka
  T.OUTFITS.rolf = { tunic: '#46689e', skin: '#e8bd94', cap: '#5a2a2a', moustache: '#3a2a20', stout: true };  // dark coat, red-brown cap, moustache
  T.OUTFITS.nurse = { tunic: '#f4f1ea', skin: '#f0cfae', cap: '#d94a3c', dress: '#f4f1ea' };
  T.OUTFITS.sick = { tunic: '#8a9ab8', skin: '#e8d4c0', hair: '#9a9aa8' };
  T.OUTFITS.porter1 = { tunic: '#d8e83a', skin: '#e3b88f', cap: '#2a3350', gloves: true };                    // hi-vis yellow-green: pops against the blue plane
  T.OUTFITS.porter2 = { tunic: '#d8e83a', skin: '#c99067', cap: '#2a3350', gloves: true, stout: true };
  T.OUTFITS.sci1 = { tunic: '#f4f1ea', skin: '#f0cfae', cap: '#3a6fb8', gloves: true };
  T.OUTFITS.sci2 = { tunic: '#e8eef4', skin: '#d9a67a', hair: '#3a2a20', dress: '#e8eef4' };
  T.OUTFITS.x1 = { tunic: '#6a8a4a', skin: '#e3b88f', cap: '#8a5a34' };
  T.OUTFITS.x2 = { tunic: '#c0504a', skin: '#f0cfae', hair: '#5a3a22', dress: '#c0504a' };
  T.OUTFITS.x3 = { tunic: '#5a7aa8', skin: '#d9a67a', hair: '#1e1714' };
  T.OUTFITS.x4 = { tunic: '#9a5a8a', skin: '#f0cfae', hair: '#e0b050', dress: '#9a5a8a' };
  T.OUTFITS.mdig = { tunic: '#e8c25a', skin: '#f0cfae', cap: '#4a8a4a', moustache: '#6a4a2a' };
};

// ---------- light: ONE coherent source. A low sun off-frame to the RIGHT (az -20): characters lit on their right side, long violet shadows fall left, its glow bleeds in from the right edge (world.js skyHalo). ----------
// Beat-driven grades: dusk (banter/plane) -> eerie (the seven graves, the 1998 dig) -> night + aurora (permafrost) -> warm (mainland) -> gold (the dream / best news) -> blue hour (finale).
const BASE = { az: -20, el: 24, sky: '#a8c4ff', ground: '#f0e4e0', hemi: 1.35, sun: '#ffe0b0', sunI: 3.8, fog: '#f6dcc8', fogNear: 40, fogFar: 600, skyTop: '#3a66bb', skyHor: '#f8d8bc', sat: 1.1, vig: 1.1, shadowExt: 18, tint: '#ffffff',
  ink: 1.0, con: 0.55, shT: '#2a2a80', hiT: '#fff6ea', lift: '#10101c', cardShade: 0.95, cardLav: '#c8d4ff' };
export const LIGHTS = {
  dusk: BASE,
  eerie: { ...BASE, sky: '#8a8ae0', ground: '#b8a8d0', fog: '#c8b0d0', skyTop: '#1a2a78', skyHor: '#c898c8', sun: '#e0b0f0', sunI: 3.0, hemi: 1.2, shT: '#18084a', sat: 1.1, tint: '#f2eaff' },
  gold: { ...BASE, sky: '#c0d0ff', ground: '#fae0b0', fog: '#ffe0b8', skyTop: '#3a70c8', skyHor: '#ffe0a8', sun: '#ffe0a0', sunI: 4.4, hemi: 1.5, sat: 1.2, tint: '#fff6e8' },
  blue: { ...BASE, sun: '#8aa4ff', sunI: 2.4, hemi: 1.4, sky: '#6a78d8', ground: '#8a88c8', fog: '#6a74b8', skyTop: '#14266a', skyHor: '#7a76c0', sat: 1.15, shT: '#1a1650', hiT: '#e8eeff', tint: '#e8ecff' },
  night: { ...BASE, az: 120, el: 38, sun: '#c0d2ff', sunI: 3.0, hemi: 1.4, sky: '#5a68c8', ground: '#3a3a7a', fog: '#20306a', fogNear: 20, fogFar: 200, skyTop: '#070f38', skyHor: '#26408a', sat: 1.2, shT: '#14123a', hiT: '#e0f0ff', lift: '#0c0c24', tint: '#eef2ff' },
  warm: { ...BASE, el: 28, sky: '#c8d8ff', ground: '#f6d6a0', hemi: 1.7, sun: '#ffd890', sunI: 2.8, fog: '#ffe6c0', fogNear: 30, fogFar: 300, skyTop: '#3f84d8', skyHor: '#ffe0b0', sat: 1.2, con: 0.34, shT: '#3a2a62', tint: '#fff6e8' },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });
const tintOf = (S) => LIGHTS[S.light].tint;

// ---------- helpers ----------
const LOCX = { strip: 488, cem: 500, ground: 1000, main: 1500, cabin: 2000 };   // strip + cem share one world (loc 'field'): no cut between them
const wl = (S) => (S.loc === 'strip' || S.loc === 'cem' ? 'field' : S.loc);
const A = (loc, p) => [LOCX[loc] + p[0], p[1], p[2]];
const K = (f, loc, pos, look, fov, extra = {}) => ({ f, pos: A(loc, pos), look: A(loc, look), fov, ...extra });
const mv = (f, a, b, x0, x1) => lerp(x0, x1, M.smooth(ramp(f, a, b)));
const pop = (f, a, d = 8) => M.back(ramp(f, a, a + d));
const tal = (f, a, b, seed = 0) => (f < a || f > b - 2 ? 0 : [2, 0, 3, 1, 2, 3, 0, 2, 1, 3, 2, 1][(Math.floor((f - a) / 3) + seed) % 12]);   // lip flaps on quoted lines only
const nod = (f, a, amp = 3, sp = 0.45) => q(amp * Math.sin((f - a) * sp), 0);
const LX = 1.3, LZ = -3.6;                                           // lift + cargo door (strip)
const CZ = -2.4;                                                     // the cast stands here in the cemetery (Rolf's hut is behind, front face z = -3.4)
const TX = 0.62, RX = -0.6;                                          // tourist (screen-right) and Rolf (screen-left)
const SEVENX = (i) => 6.2 + 0.95 * i, SEVENZ = -3.2;                // the seven miners' crosses
const DIGX = 9.2;                                                   // where the scientists dig, in front of the seven

// ---------- the hook (0-3 s): a 3/4 view of the plane's nose, a belt loader at its side door, the coffin rides up the belt ----------
const HY = -1.07, HPX = 1.2, HPZ = -7.0;                            // hook plane pose (yaw: nose toward the camera, door on the camera-left side)
const FOOT = [-1.76, -2.42], DIR = [0.877, -0.48], RAMPL = 3.4, STF = [1.0, -1.53];      // loader foot (world x, z), direction foot -> door, length
const rampPt = (s) => [FOOT[0] + s * RAMPL * DIR[0], FOOT[1] + s * RAMPL * DIR[1]];

// ---------- the plane, lift and coffin timeline (strip) ----------
const planeX = (f) => 0;
const liftAt = (f) => (f < 45 ? 0 : f < 80 ? 1.4 * M.smooth(ramp(f, 45, 80)) : f < 100 ? 1.4 : f < 488 ? 0 : f < 535 ? 1.4 * M.smooth(ramp(f, 488, 535)) : 1.4);
const SEAT = (i) => -4.4 + i * 1.3;                                  // seat x in the plane group
const CAB_Z = -6.0 - 0.7;                                            // the seats' z in world coordinates (plane at z = -6)
const CABY = 1.96;                                                   // seat top

// ---------- cameras ----------
const CAMS = {
  hook: [K(0, 'strip', [-4.4, 1.3, 3.6], [-6.2, 0.8, 0.4], 46), K(30, 'strip', [-3.0, 1.5, 5.2], [-2.6, 1.0, -1.8], 52), K(62, 'strip', [-2.4, 1.7, 3.4], [-0.4, 1.2, -3.2], 48), K(97, 'strip', [-2.0, 1.6, 2.8], [0.6, 1.3, -3.8], 44)],
  snow: [K(98, 'cem', [1.2, 6.0, 10.5], [-0.3, 1.2, -4.0], 52), K(177, 'cem', [0.2, 1.4, 4.2], [0.0, 1.55, -3.0], 46)],
  two1: [K(178, 'cem', [-0.3, 1.3, 4.2], [0.0, 1.55, CZ], 44), K(244, 'cem', [0.3, 1.3, 3.9], [0.0, 1.55, CZ], 40)],
  two2: [K(245, 'cem', [0.3, 1.3, 4.0], [-0.2, 1.5, CZ], 42), K(318, 'cem', [-0.3, 1.25, 3.6], [-0.4, 1.5, CZ], 38)],
  polish: [K(319, 'cem', [-0.2, 1.3, 4.2], [0.0, 1.5, CZ], 42), K(430, 'cem', [0.2, 1.3, 3.9], [0.0, 1.45, CZ], 38)],
  ill: [K(430, 'strip', [-2.2, 1.5, 3.4], [-1.2, 1.1, -1.0], 48), K(554, 'strip', [0.2, 2.0, 3.2], [1.6, 1.3, -1.9], 44)],
  wave: [K(555, 'strip', [0.0, 2.0, 3.2], [1.7, 1.5, -2.1], 44), K(648, 'strip', [0.3, 1.7, -0.2], [2.2, 1.4, -2.3], 38)],
  cabin: [K(649, 'cabin', [-3.0, 1.5, 1.9], [-2.2, 1.1, -0.5], 80), K(690, 'cabin', [-1.0, 1.5, 1.9], [0.0, 1.1, -0.5], 80), K(723, 'cabin', [-0.2, 1.6, 1.8], [0.6, 1.2, -0.5], 76)],
  wild: [K(724, 'cem', [1.0, 1.6, 4.2], [7.0, 1.2, -3.0], 50), K(773, 'cem', [2.6, 1.6, 3.6], [8.0, 1.25, -3.0], 48)],
  seven: [K(774, 'cem', [2.6, 1.7, 3.6], [8.2, 1.3, -3.0], 50), K(912, 'cem', [4.4, 2.0, 2.6], [10.2, 1.4, -3.0], 52)],
  dig: [K(913, 'cem', [6.4, 1.5, 2.4], [DIGX, 1.3, -1.7], 46), K(1061, 'cem', [7.0, 1.4, 1.8], [DIGX, 1.35, -1.7], 40)],
  thaw: [K(1062, 'ground', [0.0, 2.6, 8.8], [0.0, 1.0, 0.0], 54), K(1175, 'ground', [0.0, -2.6, 7.6], [0.0, -3.4, 0.0], 50)],
  freezer: [K(1176, 'ground', [0.0, -3.4, 7.4], [0.0, -4.6, 0.0], 46), K(1238, 'ground', [0.0, -4.8, 5.6], [0.0, -5.1, 0.0], 40)],
  frozen: [K(1239, 'ground', [0.0, -4.8, 5.4], [0.0, -5.1, 0.0], 40), K(1337, 'ground', [0.0, -4.9, 4.6], [0.0, -5.1, 0.0], 36)],
  germs: [K(1338, 'ground', [0.0, -4.9, 4.8], [0.0, -5.2, 0.0], 38), K(1387, 'ground', [0.2, -5.0, 4.2], [0.2, -5.3, 0.0], 36)],
  warm: [K(1388, 'main', [3.4, 2.6, 8.0], [0.0, 0.9, -3.0], 52), K(1485, 'main', [1.0, 1.7, 5.2], [0.0, 0.9, -3.0], 44)],
  dream: [K(1486, 'cem', [1.6, 1.3, 4.0], [0.0, 1.5, CZ], 44), K(1590, 'cem', [1.0, 1.3, 3.7], [0.0, 1.5, CZ], 40)],
  rolf: [K(1591, 'cem', [-1.7, 1.2, 3.8], [-0.2, 1.9, -3.0], 40), K(1686, 'cem', [-1.2, 1.2, 3.4], [-0.4, 2.0, -3.0], 36)],
  sleep: [K(1687, 'cem', [-0.5, 1.4, 3.6], [0.0, 1.5, -4.0], 44), K(1799, 'cem', [0.5, 3.0, 9.0], [0.0, 1.2, -5.0], 54)],
  shovel: [K(1800, 'cem', [-0.1, 1.4, 3.4], [-0.5, 1.0, CZ], 42), K(1883, 'cem', [-0.2, 1.4, 3.0], [-0.5, 1.0, CZ], 38)],
  sign: [K(1884, 'cem', [-0.2, 3.6, 5.0], [-0.3, 3.2, -3.0], 44), K(1920, 'cem', [0.0, 4.8, 8.0], [0.0, 4.9, -11.8], 50), K(1956, 'cem', [0.0, 4.8, 11.5], [0.0, 4.9, -11.8], 50)],
  thumb: [K(5000, 'cem', [0.1, 1.3, 3.0], [0.0, 1.5, CZ], 42)],
};
const KICKS = [{ f: 1180, a: 0.012 }, { f: 1735, a: 0.012 }, { f: 266, a: 0.02 }];
const rawCam = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { creep: 0.0005, kicks: KICKS });
  c.shadowAt = [c.look[0], 0, c.look[2]];
  const fl = (a, d, v) => (f >= a && f < a + d ? v * (1 - (f - a) / d) : 0);
  c.flash = 0;
  return c;
};
const prevShot = (S) => SHOTS[SHOTS.indexOf(S) - 1];
// prop inserts: the camera pushes in on the prop that carries the line (never a cut)
const INS = [
  { a: 392, b: 429, loc: 'cem', look: [RX - 0.35, 0.75, CZ], off: [0.8, 0.1, 2.5], fov: 32 },      // Rolf polishes the shovel
  { a: 976, b: 1050, loc: 'cem', look: [DIGX + 0.1, 1.85, -1.6], off: [0.4, -0.1, 2.3], fov: 30 },  // the vial the scientists hold up
  { a: 1344, b: 1386, loc: 'ground', look: [0.8, -6.0, 0.5], off: [0.4, 0.1, 2.6], fov: 32 },      // a sleeping germ in an ice cube
  { a: 1806, b: 1880, loc: 'cem', look: [RX - 0.35, 0.8, CZ], off: [0.7, 0.1, 2.4], fov: 30 },     // the shovel stays spotless
];
const insW = (f, I) => { const n = I.b - I.a, ri = Math.min(28, n * 0.5), ro = Math.min(26, n * 0.45); return M.smooth(ramp(f, I.a, I.a + ri)) * (1 - M.smooth(ramp(f, I.b - ro, I.b))); };
// the two crossings of the snowfield (airstrip <-> cemetery): the camera glides over almost the whole shot, so it reads as ONE continuous movement
const longGlide = (f, S) => { const c = rawCam(f), e = rawCam(S.a - 1), n = Math.round((S.b - S.a) * 0.92), t = M.smooth(clamp((f - S.a) / n));
  return { ...c, pos: lerp3(e.pos, c.pos, t), look: lerp3(e.look, c.look, t), fov: lerp(e.fov, c.fov, t), roll: lerp(e.roll || 0, c.roll || 0, t) }; };
export const camAt = (f) => {
  const S = shotAt(f), pv = prevShot(S), c = (S.id === 'snow' || S.id === 'ill') ? longGlide(f, S) : glideFrom(rawCam, f, { ...S, loc: wl(S) }, pv && { ...pv, loc: wl(pv) }, S.id === 'sign' ? 0.2 : 0.55);
  for (const I of INS) { const w = insW(f, I); if (w <= 0) continue; const t = ramp(f, I.a, I.b), look = A(I.loc, I.look), k = 1 - 0.14 * t;
    const pos = [look[0] + I.off[0] * k + 0.1 * (t - 0.5), look[1] + I.off[1], look[2] + I.off[2] * k];
    return { ...c, pos: lerp3(c.pos, pos, w), look: lerp3(c.look, look, w), fov: lerp(c.fov, I.fov, w), roll: lerp(c.roll || 0, 0, w), shadowAt: c.shadowAt, ins: w }; }
  return c;
};
// place changes dissolve over 8 frames: first frame of each shot that starts in a new place
const XF = [649, 724, 1062, 1388, 1486];
export const xfadeAt = (f) => { for (const a of XF) if (f >= a && f < a + 8) return { from: a - 1, t: M.smooth((f - a + 0.5) / 8) }; return null; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FGLENS = ['two2', 'rolf'];                                     // blur is rare (~13 % of frames in the references): only two medium shots get a lens
export const dofAt = (f) => { const S = shotAt(f), c = camAt(f); return { focus: Math.min(dist(c.pos, c.look), 60), cinf: lerp(FGLENS.includes(S.id) ? 3 : 0, 8, c.ins || 0), near: FGLENS.includes(S.id) && !(c.ins > 0.3) ? 4 : 1 }; };
export const worldAt = (f) => {
  const S = shotAt(f), W = { loc: wl(S), lightName: S.light, snow: S.id === 'sleep' || S.id === 'shovel' || S.id === 'sign' ? 0.95 : 0.5 };
  W.plane = { x: HPX, y: 0, z: HPZ, yaw: HY };
  W.doorOpen = f < 62 ? 0 : f < 80 ? M.smooth(ramp(f, 62, 80)) : f < 400 ? 1 : f < 430 ? 1 - M.smooth(ramp(f, 400, 430)) : 0;
  const t = ramp(f, 1687, 1799); W.skyPlane = f >= 1687 && f < 1830 ? { x: lerp(90, -70, M.smooth(ramp(f, 1687, 1830))), y: 20 + 6 * t, z: -70, pitch: 0.06 } : null; W.sign = S.id === 'thumb' ? 0 : ramp(f, 1892, 1918);
  if (S.loc === 'ground') W.door = M.smooth(ramp(f, 1182, 1222));
  return W;
};

// ---------- cards ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra, spec: { who, o, pos, extra } });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1] - 1.069 * s, z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const poolTint = (x, z) => [0.99, 0.99, 1.03];                   // outdoor: the grade carries the warm/cool split

const build = (f, T, depth) => {
  const S = shotAt(f), out = [], tint = tintOf(S), b = LOCX[S.loc];
  const id = (seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
  const P = (who, o, pos, extra = {}) => out.push(R(T, who, { blink: blinkAt(f, o.seed ?? 3), ...id(o.seed ?? 3), edge: 1, ...o }, [b + pos[0], pos[1], pos[2]], { tint, tintRGB: poolTint(pos[0], pos[2]), ...extra }));
  const F = (key, draw, pos, s, extra = {}) => out.push(FX(key, draw, [b + pos[0], pos[1], pos[2]], s, { tint: '#ffffff', ...extra }));
  const spark = (pos, a, s = 0.7) => { if (f >= a) F('sp' + q(((f - a) / 30) % 1, 1), (p) => T.fxSparkle(p, ((f - a) / 30) % 1), pos, s, {}); };
  const excl = (pos, a, d = 24, s = 0.3) => { if (f >= a && f < a + d) F('ex' + q(ramp(f, a, a + 8), 1), (p) => T.fxExcl(p), pos, s * M.back(ramp(f, a, a + 8)), {}); };
  const quest = (pos, a, d = 40, s = 0.3) => { if (f >= a && f < a + d) F('qu' + q(ramp(f, a, a + 8), 1), (p) => T.fxQuest(p), pos, s * M.back(ramp(f, a, a + 8)), {}); };
  const zzz = (pos, a, s = 0.4) => { if (f >= a) F('zz' + (Math.floor((f - a) / 12) % 3), (p) => T.fxZ(p, ((f - a) / 36) % 1), pos, s, {}); };
  // a tall snow-capped post near the lens in the medium shots (foreground depth, blurred): reads as a post, never as a box
  const fgPost = () => { return; /* removed: it covered the actors */  if (camAt(f).ins > 0.02) return; const m = Math.round((S.a + S.b) / 2), c = rawCam(m), fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz), ux = fx / l, uz = fz / l;
    F('fg', (p) => postCard(p), [c.pos[0] - LOCX[S.loc] + ux * 1.9 + uz * 0.3, 0.9 * 0.855, c.pos[2] + uz * 1.9 - ux * 0.3], 0.9, { order: 3 }); };
  // Rolf, the gravedigger: dark coat, moustache, shovel card in hand, a readable "ROLF" tag on the coat. sv = { roll, dy } animates the shovel.
  const rolf = (o = {}, pos = [RX, 0, CZ], sv = {}, withShovel = true) => { P('rolf', { seed: 13, expr: 'smile', R: 'hang', L: 'hang', look: 0.4, ...o }, pos);
    F('nt', (p) => nameTag(p, 'ROLF'), [pos[0] + 0.12, 0.98, pos[2] + 0.06], 0.22, { order: 6 });
    if (withShovel) F('sv', (p) => shovelCard(p), [pos[0] - 0.42 + (sv.dx || 0), 0.86 + (sv.dy || 0), pos[2] + 0.02], 0.78, { roll: sv.roll ?? 0.12, order: 4 }); };
  const tourist = (o = {}, pos = [TX, 0, CZ], extra = {}) => P('tourist', { seed: 5, expr: 'grin', R: 'hang', L: 'hang', look: -0.5, ...o }, pos, extra);
  switch (S.id) {
    case 'hook': {
      // ONE hero: the coffin. It rolls on a trolley to the foot of the belt loader (0-1.3 s), rides up the belt (1.5-2.8 s) and slides through the side door as the door rolls open.
      const t1 = M.smooth(ramp(f, 0, 38)), tp = [lerp(-6.2, FOOT[0], t1), lerp(0.4, FOOT[1], t1)], onBelt = f >= 44, sR = ramp(f, 44, 84), slide = ramp(f, 84, 97);
      if (f < 44) F('tr', (p) => trolleyCard(p), [tp[0], 0.74, tp[1]], 1.6, { order: 3 });
      const sp = onBelt ? rampPt(sR + slide * 0.45) : tp, sc = clamp(sR);
      F('cf', (p) => coffinCard(p, { shadow: 1 }), [sp[0], onBelt ? lerp(0.58, 1.12, M.smooth(sc)) : 0.64, sp[1]], 1.6, { order: 4, roll: onBelt ? 0.16 : 0.02 * Math.sin(f * 0.5) });
      const step = (f * 0.07) % 1;
      P('porter1', { seed: 31, expr: 'smile', R: 'reach', L: 'reach', step: q(f < 40 ? step : 0, 2), look: 0.6, tilt: -3 }, [f < 44 ? tp[0] - 1.1 : FOOT[0] - 1.4, 0, f < 44 ? tp[1] + 0.5 : FOOT[1] + 0.2], {});
      P('porter2', { seed: 32, expr: 'grin', R: onBelt ? 'reach' : 'hang', L: 'hang', look: 0.5 }, [FOOT[0] + 1.9 * DIR[0] + 0.95 * 0.48, 0, FOOT[1] + 1.9 * DIR[1] + 0.95 * 0.877], {});
      break; }
    case 'snow': {
      const t = ramp(f, 98, 168), tx = lerp(4.8, TX + 0.1, M.smooth(t));
      rolf({ expr: 'smile', look: 0.5, R: 'hang' }, [RX, 0, CZ]);
      tourist({ expr: 'grin', step: q(t < 1 && t > 0 ? (f * 0.07) % 1 : 0, 2), look: -0.4 }, [tx, 0, CZ + 0.1]);
      zzz([-3.6, 1.2, -2.4], 140, 0.3);
      break; }
    case 'two1': {
      // the tourist waves a travel brochure and reads the myth out loud; Rolf folds his arms and sighs
      const tt = f >= 178 && f < 234, wob = Math.sin((f - 178) * 0.4);
      rolf({ expr: 'stubborn', look: 0.4, R: 'cross', L: 'cross', headTilt: nod(f, 200, 2, 0.15) }, [RX, 0, CZ]);
      tourist({ expr: tt ? 'grin' : 'dazed', talk: tt ? tal(f, 178, 234, 1) : 0, look: -0.5, R: 'up', headTilt: nod(f, 178, tt ? 3 : 1, 0.35) }, [TX, 0, CZ]);
      F('br', (p) => brochureCard(p), [TX - 0.32, 1.22 + 0.04 * wob, CZ + 0.1], 0.42, { roll: 0.14 * wob, order: 6 });
      if (f >= 230) excl([RX - 0.05, 2.1, CZ], 232, 24, 0.28);
      fgPost();
      break; }
    case 'two2': {
      // "Burying is the problem": Rolf raises the shovel and stabs the frozen ground. CLANK. It bounces back, his arms rattle.
      const up = M.smooth(ramp(f, 250, 262)), hit = ramp(f, 262, 266), after = Math.max(0, f - 266), dec = Math.exp(-after / 6);
      const roll = f < 250 ? 0.12 : f < 262 ? lerp(0.12, -0.95, up) : f < 266 ? lerp(-0.95, 0.0, hit) : 0.55 * dec * Math.sin(after * 1.2);
      const dyv = f < 262 ? 0.55 * up : f < 266 ? lerp(0.55, 0.0, hit) : 0.35 * dec * Math.abs(Math.sin(after * 0.9));
      const rr = f >= 245 && f < 309, tt = f >= 319;
      rolf({ expr: f >= 266 && f < 300 ? 'pained' : rr ? 'smile' : 'dazed', talk: rr ? tal(f, 245, 309, 2) : 0, look: 0.4, R: f >= 250 && f < 292 ? 'lift' : 'hang', lift: q(0.1 + 0.2 * up, 2), tilt: f >= 266 ? q(5 * dec * Math.sin(after * 1.3), 1) : 0, headTilt: nod(f, 245, 3, 0.4) }, [RX, 0, CZ], { roll, dy: dyv, dx: 0.95 });
      tourist({ expr: f >= 266 && f < 310 ? 'shock' : 'dazed', look: -0.5, R: f >= 266 && f < 300 ? 'cheek' : 'hang', headTilt: nod(f, 262, 2, 0.2) }, [TX, 0, CZ]);
      if (f >= 266 && f < 300) { F('hitx', (p) => T.fxSparkle(p, ramp(f, 266, 300)), [RX + 0.4, 0.4, CZ + 0.1], 1.0, { order: 6 }); if ((f % 10) < 5) F('dust' + (Math.floor(f / 10) % 3), (p) => T.fxDust(p, ((f % 10) / 5), '#cfd8ff'), [RX + 0.4, 0.2, CZ + 0.2], 0.6, { order: 4 }); }
      fgPost();
      break; }
    case 'polish': {
      const tt = f >= 319 && f < 382, rr = f >= 392 && f < 420, buff = f >= 392 ? Math.sin((f - 392) * 0.7) : 0;
      rolf({ expr: rr ? 'grin' : 'stubborn', talk: rr ? tal(f, 392, 420, 3) : 0, look: 0.4, R: f >= 388 ? 'lift' : 'hang', lift: q(0.1 + (f >= 392 ? 0.2 * Math.abs(buff) : 0), 2), headTilt: nod(f, 392, 2, 0.4) }, [RX, 0, CZ], { roll: 0.12 + 0.05 * buff });
      tourist({ expr: tt ? 'smile' : 'grin', talk: tt ? tal(f, 319, 382, 4) : 0, look: -0.5, R: tt ? 'cheek' : 'hang', L: 'hip', headTilt: nod(f, 319, 3, 0.4) }, [TX, 0, CZ]);
      if (f >= 396 && f < 432) spark([RX - 0.45, 0.78 + 0.2 * Math.abs(buff), CZ], 398, 0.5);
      break; }
    case 'ill': case 'wave': {
      // a seriously ill man is helped up the airstairs to the plane door ("you're flown out"), then waves goodbye from the doorway; the nurse and the townsfolk wave back
      const walkT = M.smooth(ramp(f, 430, 492)), climb = M.smooth(ramp(f, 492, 540)), pp = f < 492 ? [lerp(-5.0, STF[0], walkT), lerp(-0.4, STF[1], walkT)] : [STF[0] + climb * 1.2 * DIR[0], STF[1] + climb * 1.2 * DIR[1]];
      const wv = S.id === 'wave' && f >= 560;
      P('sick', { seed: 41, expr: f < 540 ? 'pained' : 'smile', R: wv ? 'wave' : 'hang', wv: f * 0.4, L: 'hang', step: q(f < 540 && (f < 492 ? walkT < 0.99 : climb < 0.99) ? (f * 0.06) % 1 : 0, 2), look: 0.4, tilt: f < 540 ? 4 : 0 }, [pp[0], 0.62 * climb, pp[1]], {});
      P('nurse', { seed: 42, expr: wv ? 'grin' : 'smile', R: wv ? 'wave' : 'reach', wv: f * 0.4 + 2, L: 'hang', step: q(f < 492 && walkT < 0.99 ? (f * 0.06) % 1 : 0, 2), look: 0.5 }, [f < 492 ? pp[0] - 1.1 : STF[0] - 1.2, 0, f < 492 ? pp[1] + 0.4 : STF[1] + 0.5], {});
      [['x1', -3.6, -3.4], ['x2', -4.6, -2.6], ['x3', -5.6, -3.6], ['x4', -6.6, -2.4], ['x1', -7.6, -3.2]].forEach(([who, x, z], i) => {
        P(who, { seed: 20 + i, expr: wv ? 'grin' : 'dazed', R: wv ? 'wave' : 'hang', wv: f * 0.4 + i * 1.7, L: i % 2 ? 'hip' : 'hang', look: 0.5, bob: 0, tilt: 0, headTilt: Math.round(1.6 * Math.sin((f + i * 17) * 0.03)) }, [x, 0, z], { s: 0.98 }); });
      break; }
    case 'cabin': {
      // INSIDE the plane: the camera is in the aisle; seats, windows with sky, overhead bins. The coffin has two seats, a pillow and a seat belt, and is napping; the tourist is jammed in one seat with his suitcase.
      const sx = (i) => -7.2 + 1.6 * i, zc = -0.55;
      F('cf', (p) => coffinCard(p, { shadow: 1, pillow: 1, belt: 1 }), [(sx(4) + sx(5)) / 2, 0.5 + 0.162 * 1.9, zc], 1.9, { order: 4 });
      zzz([(sx(4) + sx(5)) / 2 - 0.3, 1.9, zc], 662, 0.55);
      P('sick', { seed: 41, expr: 'smile', R: 'hang', L: 'hang', look: 0.3 }, [sx(1), 0.5 - 0.45 * 0.95, zc], { s: 0.95, blob: false });
      P('tourist', { seed: 5, expr: f < 676 ? 'shock' : 'pained', R: 'cross', L: 'cross', look: 0.5, tilt: -4, headTilt: nod(f, 649, 2, 0.2) }, [sx(3), 0.5 - 0.45 * 1.0, zc], { s: 1.0, blob: false });
      F('sc', (p) => suitcaseCard(p), [sx(3) + 0.25, 0.95, zc + 0.15], 0.55, { order: 6 });
      if (f >= 662 && f < 700) excl([sx(3), 2.2, zc], 662, 30, 0.3);
      break; }
    case 'wild': case 'seven': {
      const sv = S.id === 'seven';
      rolf({ expr: sv ? 'dazed' : 'grin', L: 'point', look: 0.6, talk: 0 }, [4.7, 0, -1.9]);
      tourist({ expr: sv ? 'shock' : 'dazed', look: 0.5, L: sv ? 'cheek' : 'hang' }, [5.7, 0, -1.8]);
      if (sv) for (let i = 0; i < 7; i++) { const a = 784 + i * 16; if (f >= a) F('hm' + i, (p) => helmetCard(p, { glow: 0.5 + 0.5 * Math.sin(f * 0.1 + i) }), [SEVENX(i), 2.75 + 0.07 * Math.sin(f * 0.12 + i), SEVENZ + 0.1], 1.25 * pop(f, a, 10), { order: 4 }); }
      if (sv && f >= 800 && f < 860) excl([5.7, 2.0, -1.8], 802, 30, 0.28);
      break; }
    case 'dig': {
      const t = Math.sin(f * 0.34), dz = -1.6;
      P('sci1', { seed: 51, expr: f < 970 ? 'smile' : 'grin', R: f < 970 ? 'lift' : 'up', L: 'reach', lift: q(0.15 + 0.2 * Math.max(0, t), 2), look: 0.6, tilt: f < 970 ? q(3 * t, 1) : 0 }, [DIGX - 0.9, 0, dz], {});
      P('sci2', { seed: 52, expr: f < 970 ? 'smile' : 'joy', R: 'reach', L: 'lift', lift: q(0.15 + 0.2 * Math.max(0, -t), 2), look: -0.6, tilt: f < 970 ? q(-3 * t, 1) : 0 }, [DIGX + 0.9, 0, dz], {});
      if (f < 970) { F('sv1', (p) => shovelCard(p), [DIGX - 0.4, 0.8, dz + 0.05], 0.7, { roll: -0.5 - 0.3 * t, order: 4 }); if ((f % 14) < 7) F('dust' + (Math.floor(f / 14) % 3), (p) => T.fxDust(p, ((f % 14) / 7), '#8a6a8a'), [DIGX, 0.3, dz + 0.3], 0.4, { order: 4 }); }
      else { F('vial', (p) => vialCard(p, { k: ramp(f, 976, 1040) }), [DIGX + 0.1, 1.9, dz + 0.1], 0.5, { order: 5 }); spark([DIGX + 0.1, 2.25, dz + 0.1], 990, 0.5); }
      if (f >= 1020 && f < 1060) quest([DIGX, 2.45, dz], 1022, 36, 0.26);
      break; }
    case 'thaw': {
      F('th', (p) => thermoCard(p, { k: 0.15 }), [3.2, -3.4, 0.4], 0.8, { order: 4 }); spark([3.2, -2.5, 0.4], 1110, 0.4);
      break; }
    case 'freezer': case 'frozen': case 'germs': {
      const op = M.smooth(ramp(f, 1182, 1222));
      if (op > 0.5) F('cf', (p) => coffinCard(p, { snow: 1 }), [0.0, -5.0 + 0.04 * Math.sin(f * 0.06), 0.35], 1.9 * pop(f, 1210, 12), { order: 4 });
      if (f >= 1190) F('fr' + (Math.floor(f / 8) % 4), (p) => T.fxSteam(p, ((f % 32) / 32)), [-1.0, -3.9, 0.7], 0.8, { order: 5 });
      if (f >= 1250) for (const [i, x, y, s] of [[0, 0.8, -6.0, 0.5], [1, -0.8, -5.9, 0.3], [2, 0.1, -4.0, 0.3]]) F('gm' + i, (p) => iceCard(p), [x, y, 0.5], s, { order: 4 });
      if (f >= 1240 && f < 1290) quest([0.0, -3.6, 0.5], 1244, 40, 0.3);
      break; }
    case 'warm': {
      const lower = M.smooth(ramp(f, 1400, 1450));
      P('mdig', { seed: 61, expr: 'smile', R: 'reach', L: 'reach', look: 0.4, lift: q(0.2 * (1 - lower), 2) }, [-1.4, 0, -2.6], {});
      P('porter2', { seed: 62, expr: 'grin', R: 'reach', L: 'reach', look: -0.4 }, [1.4, 0, -2.6], {});
      F('cf', (p) => coffinCard(p, {}), [0.0, lerp(0.9, 0.3, lower), -2.6], 1.5, { order: 4 });
      F('bd', (p) => birdCard(p, { t: f / 30 }), [mv(f, 1388, 1485, 4.0, -3.0), 4.6 + 0.3 * Math.sin(f * 0.08), -6.0], 0.5, { order: 4 });
      F('sn', (p) => T.fxSparkle(p, ((f - 1388) / 30) % 1), [2.8, 3.5, -8], 1.2, { order: 4 });
      break; }
    case 'dream': case 'rolf': {
      // "that's the dream": the tourist imagines a deckchair under a palm. "No work is the best news": Rolf points at the GRAVES DUG: 0 board, then thumbs up.
      const tt = f >= 1486 && f < 1581, rr = f >= 1591 && f < 1677;
      rolf({ expr: rr ? 'grin' : 'smile', talk: rr ? tal(f, 1591, 1677, 5) : 0, look: 0.3, R: rr ? (f < 1640 ? 'point' : 'thumb') : 'hang', headTilt: nod(f, 1591, rr ? 3 : 1, 0.4) }, [RX, 0, CZ]);
      tourist({ expr: tt ? 'laugh' : 'smile', talk: tt ? tal(f, 1486, 1581, 6) : 0, look: -0.5, R: tt ? 'up' : 'hang', headTilt: nod(f, 1486, tt ? 3 : 1, 0.35) }, [TX, 0, CZ]);
      if (f >= 1516 && f < 1600) F('dr', (p) => dreamCard(p), [TX - 0.05, 3.15, CZ], 1.0 * pop(f, 1516, 12), { order: 6 });
      if (tt && f >= 1520) spark([TX, 2.2, CZ], 1522, 0.5);
      if (S.id === 'rolf') fgPost();
      break; }
    case 'sleep': case 'shovel': case 'sign': {
      rolf({ expr: S.id === 'sleep' ? 'smile' : 'smile_closed', look: 0.4, R: 'hang', headTilt: 0 }, [RX, 0, CZ]);
      tourist({ expr: 'smile', look: -0.5, R: 'hang' }, [TX, 0, CZ]);
      for (let i = 0; i < 4; i++) zzz([[-3.2, -2.4, 2.6, 3.4][i], 0.6 + 0.2 * (i % 2), -1.8], 1700 + i * 14, 0.34);
      if (S.id === 'shovel' && f >= 1812) spark([RX - 0.45, 1.1, CZ], 1814, 0.7);
      if (S.id === 'shovel' && f >= 1850) spark([RX - 0.6, 0.7, CZ], 1852, 0.5);
      break; }
    case 'thumb': {
      rolf({ expr: 'grin', R: 'thumb', look: 0.4 }, [RX, 0, CZ]); tourist({ expr: 'laugh', R: 'up' }, [TX, 0, CZ]); break; }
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
