// "The Village With No Roads" (Giethoorn, P1) — shot plan timed to voice.mp3 (73.87 s = 2216 frames @ 30 fps). Everything is a pure function of the frame.
// Voice (frames): 0-66 no roads | 76-112 streets are water | 121-207 a boat parked at every front door | 222-287 tourist arrives dragging a suitcase | 299-319 "Excuse me," (TOURIST) |
// 326-366 asks a local called Jaap | 379-406 "where is the road?" (TOURIST) | 418-448 "This is the road," (JAAP) | 481-527 "But I can't drive on water!" (TOURIST) | 538-589 "Correct. That's why we sail." (JAAP) |
// 601-633 but it gets weirder | 643-687 called Giethoorn | 692-750 legend: goat horns | 760-839 settlers dug some up | 842-920 on the village flag | 932-987 tries the bridges | 997-1032 second bridge wins |
// 1041-1104 phone: "No road found." | 1116-1173 Jaap lends a whisper boat | 1183-1223 electric, silent | 1228-1291 duck complaining | 1305-1355 thatched roofs | 1364-1400 wooden bridges | 1408-1455 gardens |
// 1468-1789 "You see," peat -> canals -> islands -> no room for roads -> bridges | 1802-2008 how to visit (train, bus, before eleven, rent a boat, float) | 2019-2209 he never found the road ... a boat at every door.
// Screen note: looking toward -z, screen-right is +x; looking toward +x (across the canal), screen-right is +z. The `side()` helper works out look/flip for any camera.
import { M, camFromKeys, glideFrom, idle, blinkAt, q, clamp, lerp, lerp3, ramp } from '../../engine/motion.js';
import { WH, QY, PATH_X0, DOCK_Z, BRIDGES, BR_HW, bridgeY, MOOR_X, BOAT_LEN } from './layout.js';
import { duckCard, phoneRoad, goatHorns, goatHead, shovelCard, cartCard, peatStack, flame, keyCard, suitcaseCard } from './props.js';
import { bubble } from '../naples-suspended-coffee/props.js';

export const FPS = 30, TOTAL = 2216, DECK = QY;
export const SHOTS = [
  { id: 'hook1', cut: true, a: 0, b: 66, light: 'day', loc: 'canal' },
  { id: 'hook2', a: 67, b: 120, light: 'day', loc: 'canal' },
  { id: 'hook3', a: 121, b: 221, light: 'day', loc: 'canal' },
  { id: 'arrive', cut: true, a: 222, b: 298, light: 'day', loc: 'canal' },
  { id: 'ask1', a: 299, b: 378, light: 'day', loc: 'canal' },
  { id: 'ask2', a: 379, b: 417, light: 'day', loc: 'canal' },
  { id: 'road1', a: 418, b: 480, light: 'day', loc: 'canal' },
  { id: 'cant', a: 481, b: 537, light: 'day', loc: 'canal' },
  { id: 'sail1', a: 538, b: 600, light: 'day', loc: 'canal' },
  { id: 'weird', a: 601, b: 642, light: 'day', loc: 'canal' },
  { id: 'name', a: 643, b: 687, light: 'day', loc: 'canal' },
  { id: 'dig1', a: 688, b: 759, light: 'old', loc: 'bog' },
  { id: 'dig2', a: 760, b: 841, light: 'old', loc: 'bog' },
  { id: 'flag', a: 842, b: 931, light: 'day', loc: 'canal' },
  { id: 'bridge1', cut: true, a: 932, b: 996, light: 'day', loc: 'canal' },
  { id: 'bridge2', cut: true, a: 997, b: 1040, light: 'day', loc: 'canal' },
  { id: 'phone', a: 1041, b: 1115, light: 'day', loc: 'canal' },
  { id: 'boat1', cut: true, a: 1116, b: 1173, light: 'day', loc: 'canal' },
  { id: 'motor', a: 1174, b: 1227, light: 'day', loc: 'canal' },
  { id: 'duck', a: 1228, b: 1291, light: 'day', loc: 'canal' },
  { id: 'roofs', a: 1292, b: 1355, light: 'day', loc: 'canal' },
  { id: 'under', a: 1356, b: 1407, light: 'day', loc: 'canal' },
  { id: 'garden', a: 1408, b: 1467, light: 'day', loc: 'canal' },
  { id: 'p1', a: 1468, b: 1520, light: 'old', loc: 'bog' },
  { id: 'p2', a: 1521, b: 1582, light: 'old', loc: 'bog' },
  { id: 'p3', a: 1583, b: 1696, light: 'old', loc: 'bog' },
  { id: 'p4', a: 1697, b: 1743, light: 'old', loc: 'bog' },
  { id: 'p5', a: 1744, b: 1801, light: 'old', loc: 'bog' },
  { id: 'v1', a: 1802, b: 1825, light: 'day', loc: 'canal' },
  { id: 'v2', a: 1826, b: 1863, light: 'day', loc: 'canal' },
  { id: 'v3', a: 1864, b: 1903, light: 'day', loc: 'canal' },
  { id: 'v4', a: 1904, b: 1964, light: 'day', loc: 'canal' },
  { id: 'v5', a: 1965, b: 2018, light: 'day', loc: 'canal' },
  { id: 'f1', a: 2019, b: 2078, light: 'day', loc: 'canal' },
  { id: 'f2', a: 2079, b: 2115, light: 'day', loc: 'canal' },
  { id: 'f3', a: 2116, b: 2165, light: 'day', loc: 'canal' },
  { id: 'f4', a: 2166, b: 2215, light: 'day', loc: 'canal' },
  { id: 'thumb', a: 5000, b: 5000, light: 'day', loc: 'canal' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 2];
export const smooth = M.smooth;
export const setup = (T) => {
  T.OUTFITS.tourist = { tunic: '#2f86d6', skin: '#f5c9a0', cap: '#e2453c', pack: '#f0a02a' };
  T.OUTFITS.jaap = { tunic: '#e8832a', skin: '#f0c8a0', cap: '#2a3350', moustache: '#c89a50', stout: true };
  T.OUTFITS.x1 = { tunic: '#6a8a4a', skin: '#e3b88f', cap: '#8a5a34' };
  T.OUTFITS.x2 = { tunic: '#c0504a', skin: '#f0cfae', hair: '#5a3a22', dress: '#c0504a' };
  T.OUTFITS.x3 = { tunic: '#5a7aa8', skin: '#d9a67a', hair: '#1e1714' };
  T.OUTFITS.x4 = { tunic: '#9a5a8a', skin: '#f0cfae', hair: '#e0b050', dress: '#9a5a8a' };
  T.OUTFITS.dig1 = { tunic: '#8a6a4a', skin: '#e8bd94', cap: '#4a3a2a', moustache: '#4a3020' };
  T.OUTFITS.dig2 = { tunic: '#7a6a52', skin: '#f0cfae', hair: '#3a2a20' };
  T.OUTFITS.dig3 = { tunic: '#9a7a52', skin: '#d9a67a', cap: '#6a4a2a', stout: true };
  T.OUTFITS.wife = { tunic: '#b86a4a', skin: '#f0cfae', hair: '#6a4a2a', dress: '#b86a4a' };
  T.OUTFITS.tr1 = { tunic: '#3aa86a', skin: '#f5c9a0', cap: '#f4d03f' };
  T.OUTFITS.tr2 = { tunic: '#d94a8a', skin: '#ecd0b6', hair: '#2b211c' };
  T.OUTFITS.tr3 = { tunic: '#4a4a58', skin: '#c99067', hair: '#1e1714', stout: true };
};

// ---------- light: an outdoor day (airport 'road' balance) with the house grade; the bog is warmer and a little sepia ("centuries ago") ----------
const BASE = { az: -60, el: 38, sky: '#c2d0ff', ground: '#f6d2a4', hemi: 1.9, sun: '#ffdca8', sunI: 2.5, fog: '#d6dcea', fogNear: 20, fogFar: 200, skyTop: '#3f80d6', skyHor: '#d4def0', sat: 1.15, vig: 0.8, shadowExt: 16, tint: '#ffffff',
  ink: 1.0, con: 0.3, shT: '#1c1236', hiT: '#fff0d8', lift: '#160a0c', cardShade: 0.9, cardLav: '#d6ccff' };
export const LIGHTS = { day: BASE, old: { ...BASE, sky: '#ffe8c8', ground: '#e8c898', fog: '#ecdcc0', skyTop: '#6f9ad0', skyHor: '#f0dcc0', sat: 1.02, tint: '#fff2df', shadowExt: 18, fogNear: 30, fogFar: 260 } };
export const lightFor = (S) => ({ ...LIGHTS[S.light] });
const tintOf = (S) => LIGHTS[S.light].tint;

// ---------- helpers ----------
const LOCX = { canal: 0, bog: 500 };
const TOP = 0.42;                                  // bog ground height
const A = (loc, p) => [LOCX[loc] + p[0], p[1], p[2]];
const K = (f, loc, pos, look, fov, extra = {}) => ({ f, pos: A(loc, pos), look: A(loc, look), fov, ...extra });
const mv = (f, a, b, x0, x1) => lerp(x0, x1, M.smooth(ramp(f, a, b)));
const pop = (f, a, d = 8) => M.back(ramp(f, a, a + d));
const tal = (f, a, b, seed = 0) => (f < a || f > b - 2 ? 0 : [2, 0, 3, 1, 2, 3, 0, 2, 1, 3, 2, 1][(Math.floor((f - a) / 3) + seed) % 12]);   // lip flaps on quoted lines only
const nod = (f, a, amp = 3, sp = 0.45) => q(amp * Math.sin((f - a) * sp), 0);
// screen-right on the ground for a camera; side(): +1 when b is to the screen-right of a, -1 when to the left (so look/flip/pointing work for any camera)
const rightOf = (c) => { const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz) || 1; return [-fz / l, fx / l]; };
const side = (c, a, b, gain = 1.4) => { const r = rightOf(c); return clamp(((b[0] - a[0]) * r[0] + (b[2] - a[2]) * r[1]) * gain, -1, 1); };

// ---------- the boat: where it is on the water, one function used by the hull (world.js) and the seated cards ----------
const DOCKB = { x: MOOR_X, z: -11.0 };
const BOAT_SEAT = 0.55;                            // seat of the skipper (towards the stern, where the tiller is)
const boatY = (f) => 0.06 + 0.04 * Math.sin(f * 0.11);
const sailDist = (f) => { const t = Math.max(0, f - 1176), u = Math.min(1, t / 54), I = u ** 6 - 3 * u ** 5 + 2.5 * u ** 4; return 0.062 * (54 * I + Math.max(0, t - 54)); };
const boatPos = (f) => {
  if (f >= 1930) return { x: 1.0 + 0.1 * Math.sin(f * 0.02), z: -6.6 - 0.07 * (f - 1965) };      // the finale: drifts past the dock and on down the canal
  if (f >= 1176) return { x: mv(f, 1176, 1262, DOCKB.x, 0.35) + 0.12 * Math.sin(f * 0.02) * ramp(f, 1176, 1262), z: DOCKB.z - sailDist(f) };   // eases out of the dock, steers to mid-canal
  return { x: DOCKB.x, z: DOCKB.z };
};
export const boatAt = (f) => {
  const p = boatPos(f), a = boatPos(f - 3), b = boatPos(f + 3), moving = f >= 1176;
  const speed = moving ? Math.hypot(b.x - a.x, b.z - a.z) / 6 : 0;
  let roll = moving ? 0.018 * Math.sin(f * 0.05) : 0;
  if (f >= 1150 && f < 1176) { const t = f - 1150; roll = 0.09 * Math.exp(-t / 9) * Math.sin(t * 0.8); }   // rocks when the tourist steps in
  const yaw = moving && speed > 0.005 ? Math.atan2(-(b.x - a.x), -(b.z - a.z)) : 0;
  return { x: p.x, z: p.z, yaw, speed, roll, bob: 0 };
};
const inBoat = (B, lx, lz) => [B.x + lx * Math.cos(B.yaw) + lz * Math.sin(B.yaw), B.z - lx * Math.sin(B.yaw) + lz * Math.cos(B.yaw)];
// tour boats: a flotilla floods the canal while he says "when the crowds arrive"
const tourAt = (f) => (f < 1900 || f > 2040 ? null : [0, 1, 2, 3, 4].map((i) => ({ x: -1.15 + 0.3 * Math.sin(i * 2), z: -1.0 - 0.09 * (f - 1925 - 11 * i), yaw: 0 })));

// ---------- tourist / Jaap tracks ----------
const JAAP_P = [2.68, QY, -8.85];
const TOUR_STAND = [3.95, QY, -7.45];
const walkStep = (f, f0, spd = 0.075) => ((Math.max(0, f - f0) * spd) / 0.9) % 1;
const touristTrack = (f) => {                       // { pos, mode, step, tilt, roll, show }
  if (f < 222) return { show: false };
  if (f < 299) { const t = M.smooth(ramp(f, 222, 292)); return { show: true, pos: [4.1, QY, lerp(-0.4, -6.9, t)], mode: 'walk', step: walkStep(f, 222, 0.082) }; }
  if (f < 481) return { show: true, pos: TOUR_STAND, mode: 'stand' };
  if (f < 538) return { show: true, pos: [mv(f, 481, 500, 3.95, 3.5), QY, -7.45], mode: 'stand' };
  if (f < 688) return { show: true, pos: [3.5, QY, -7.45], mode: 'stand' };
  if (f < 842) return { show: false };
  if (f < 932) return { show: true, pos: [3.75, QY, -8.0], mode: 'stand' };
  if (f < 997) { const t = ramp(f, 934, 990), x = lerp(5.3, -5.3, t); return { show: true, pos: [x, bridgeY(x), BRIDGES[0]], mode: 'walk', step: walkStep(f, 934, 0.1), tilt: -4 * Math.sign(-1) }; }
  if (f < 1041) {                                    // the second bridge wins: climbs, loses the suitcase, slides back down
    const climb = M.smooth(ramp(f, 999, 1010)), slide = M.smooth(ramp(f, 1013, 1030)), x = lerp(5.3, 3.0, climb) + lerp(0, 1.9, slide);
    return { show: true, pos: [x, bridgeY(x), BRIDGES[1]], mode: f < 1012 ? 'walk' : 'fall', step: walkStep(f, 999, 0.09), roll: -1.15 * slide + 0.9 * ramp(f, 1031, 1040) };
  }
  if (f < 1116) return { show: true, pos: [4.9, bridgeY(4.9), BRIDGES[1]], mode: 'sit' };
  if (f < 1138) return { show: true, pos: [3.75, QY, -9.7], mode: 'stand' };
  if (f < 1160) { if (f < 1150) return { show: true, pos: [lerp(3.75, 2.6, M.smooth(ramp(f, 1138, 1150))), QY, lerp(-9.7, -9.45, M.smooth(ramp(f, 1138, 1150)))], mode: 'walk', step: walkStep(f, 1138, 0.08) };
    const u = M.smooth(ramp(f, 1150, 1160)), seat = inBoat(boatAt(1170), 0, BOAT_SEAT); return { show: true, mode: 'hop', pos: [lerp(2.6, seat[0], u), lerp(QY, boatY(f) + 0.4 - 0.45 * 0.68, u) + 0.35 * Math.sin(Math.PI * u), lerp(-9.45, seat[1], u)], s: lerp(1, 0.68, u) }; }
  if (f < 1176) return { show: true, mode: 'boat' };
  if (f < 1468) return { show: true, mode: 'boat' };
  if (f < 1965) return { show: false };
  return { show: true, mode: 'boat' };
};

// ---------- cameras ----------
const CAMS = {
  hook1: [K(0, 'canal', [0.2, 1.45, 12.5], [0.1, 1.5, -22], 48), K(66, 'canal', [0.1, 1.4, 9.0], [0.1, 1.5, -24], 48)],
  hook2: [K(67, 'canal', [0.6, 0.9, 5.5], [0.0, 1.0, -24], 52), K(120, 'canal', [0.2, 0.75, 0.5], [0, 1.0, -26], 52)],
  hook3: [K(121, 'canal', [-0.4, 1.3, -6.0], [3.2, 1.3, -11.5], 50), K(221, 'canal', [-0.8, 1.35, -12.5], [3.4, 1.2, -17], 50)],
  arrive: [K(222, 'canal', [-1.4, 1.3, -0.2], [4.1, 1.1, -1.6], 52), K(298, 'canal', [-1.1, 1.3, -5.6], [4.0, 1.1, -7.5], 52)],
  ask1: [K(299, 'canal', [-1.8, 1.3, -5.7], [3.4, 1.15, -8.2], 50), K(378, 'canal', [-1.7, 1.3, -5.9], [3.4, 1.15, -8.2], 46)],
  ask2: [K(379, 'canal', [-0.7, 1.3, -4.5], [3.9, 1.25, -7.45], 44), K(417, 'canal', [-0.4, 1.3, -4.3], [3.9, 1.25, -7.45], 42)],
  road1: [K(418, 'canal', [0.4, 1.2, -5.0], [3.5, 1.3, -8.2], 42), K(480, 'canal', [-3.8, 1.7, -3.0], [3.4, 1.3, -8.6], 52)],
  cant: [K(481, 'canal', [-3.8, 1.7, -3.0], [3.4, 1.3, -8.4], 52), K(537, 'canal', [-3.4, 1.6, -4.0], [3.4, 1.2, -8.2], 48)],
  sail1: [K(538, 'canal', [-3.4, 1.6, -4.0], [3.1, 1.0, -9.2], 48), K(600, 'canal', [-2.8, 1.3, -7.0], [2.7, 0.9, -10.0], 44)],
  weird: [K(601, 'canal', [-2.8, 1.3, -7.0], [3.2, 1.3, -8.6], 46), K(642, 'canal', [-2.2, 1.4, -6.0], [3.6, 1.5, -8.2], 42)],
  name: [K(643, 'canal', [-2.2, 1.4, -6.0], [3.8, 1.6, -7.6], 42), K(687, 'canal', [-1.8, 1.5, -5.6], [4.0, 1.9, -7.2], 40)],
  dig1: [K(688, 'bog', [5.5, 2.6, 9.5], [0, 0.9, 1.5], 46), K(759, 'bog', [3.2, 1.8, 8.2], [0, 1.0, 2.6], 42)],
  dig2: [K(760, 'bog', [3.2, 1.8, 8.2], [0, 1.0, 2.6], 44), K(841, 'bog', [2.6, 1.7, 8.4], [0, 1.2, 2.8], 40)],
  flag: [K(842, 'canal', [1.4, 1.2, -5.0], [3.0, 3.4, -9.4], 54), K(931, 'canal', [0.8, 1.4, -6.4], [3.0, 2.6, -9.4], 48)],
  bridge1: [K(932, 'canal', [0.0, 2.2, -6.5], [0, 1.6, -24], 58), K(996, 'canal', [0.1, 2.0, -7.5], [0, 1.6, -24], 56)],
  bridge2: [K(997, 'canal', [0.6, 1.7, -35.0], [2.8, 1.7, -46], 54), K(1040, 'canal', [1.0, 1.7, -36.0], [3.4, 1.8, -46], 46)],
  phone: [K(1041, 'canal', [1.0, 1.7, -36.0], [3.9, 1.9, -46], 44), K(1115, 'canal', [1.4, 1.8, -37.0], [4.2, 2.0, -46], 40)],
  boat1: [K(1116, 'canal', [-1.4, 1.4, -7.0], [3.0, 1.0, -10.2], 50), K(1173, 'canal', [-1.0, 1.3, -6.8], [2.6, 0.9, -10.6], 46)],
  bog1: null,
  p1: [K(1468, 'bog', [3.0, 4.6, 14], [-6.5, 0.6, 2.5], 50), K(1520, 'bog', [0.5, 3.2, 11], [-6.8, 0.9, 3.2], 44)],
  p2: [K(1521, 'bog', [-0.5, 2.4, 11], [-7.0, 1.0, 3.0], 44), K(1582, 'bog', [-2.8, 1.8, 9.0], [-6.8, 1.1, 3.0], 42)],
  p3: [K(1583, 'bog', [-1.5, 2.6, 9], [-1.5, 0.4, -4], 50), K(1650, 'bog', [0, 6.5, 12], [0, 0.2, -4], 52), K(1696, 'bog', [0.5, 7.5, 12.5], [0, 0.2, -3], 50)],
  p4: [K(1697, 'bog', [-7.5, 2.0, 7.5], [-6, 0.9, 1.5], 44), K(1743, 'bog', [-6.8, 1.7, 6.5], [-5.4, 1.0, 1.5], 38)],
  p5: [K(1744, 'bog', [-6.8, 1.7, 6.5], [-4.4, 1.0, 1.5], 38), K(1801, 'bog', [-5.5, 2.4, 8], [-3, 0.8, 1.5], 44)],
  v1: [K(1802, 'canal', [-2.6, 1.4, -6.2], [3.0, 1.2, -9.0], 50), K(1825, 'canal', [-2.4, 1.4, -6.4], [3.0, 1.2, -9.0], 46)],
  v2: [K(1826, 'canal', [-2.4, 1.4, -6.4], [3.4, 1.3, -8.8], 46), K(1863, 'canal', [-2.2, 1.4, -6.6], [3.6, 1.4, -8.7], 42)],
  v3: [K(1864, 'canal', [-2.2, 1.4, -6.6], [3.6, 1.4, -8.7], 42), K(1903, 'canal', [-2.0, 1.4, -6.8], [3.8, 1.5, -8.6], 40)],
  v4: [K(1904, 'canal', [-3.6, 1.7, -5.8], [3.6, 1.6, -8.8], 50), K(1964, 'canal', [-3.8, 1.8, -6.2], [3.0, 1.4, -8.4], 54)],
  v5: [K(1965, 'canal', [-3.8, 1.8, -5.6], [2.6, 1.0, -8.2], 54), K(2018, 'canal', [-3.6, 1.7, -8.4], [2.2, 0.9, -10.0], 50)],
  thumb: [K(5000, 'canal', [0, 0, 0], [0, 0, -1], 40)],
};
// boat-relative cameras (they ride along): [dx, dy, dz, lx, ly, lz, fov] relative to the boat, keys per shot
const RIDE = {
  motor: [{ f: 1174, c: [-1.0, 1.2, 6.6, 0.0, 0.7, 0.4, 46] }, { f: 1227, c: [-0.8, 1.1, 5.4, 0.0, 0.7, 0.6, 44] }],
  duck: [{ f: 1228, c: [-0.3, 1.9, 2.8, -0.4, 0.4, -1.8, 52] }, { f: 1291, c: [-0.2, 1.8, 2.3, -0.4, 0.45, -1.8, 50] }],
  roofs: [{ f: 1292, c: [-1.2, 0.9, 2.6, 2.8, 1.5, -0.4, 52] }, { f: 1355, c: [-1.1, 1.0, 2.0, 3.2, 2.3, -0.8, 52] }],
  under: [{ f: 1356, c: [-0.6, 1.3, 4.2, 0.0, 1.5, -6.0, 50] }, { f: 1407, c: [-0.3, 1.3, 3.8, 0.0, 1.0, -6.0, 48] }],
  garden: [{ f: 1408, c: [1.1, 0.9, 2.6, -2.2, 0.9, -0.4, 50] }, { f: 1467, c: [1.0, 0.85, 2.0, -2.0, 0.85, -0.5, 44] }],
  f1: [{ f: 2019, c: [-1.2, 1.1, 5.6, 0.15, 0.95, 0.2, 48] }, { f: 2078, c: [-1.1, 1.05, 4.6, 0.05, 0.95, 0.3, 46] }],
  f2: [{ f: 2079, c: [-1.1, 1.0, 4.6, 0.0, 1.0, 0.5, 42] }, { f: 2115, c: [-1.0, 0.95, 3.9, 0.0, 1.0, 0.5, 40] }],
  f3: [{ f: 2116, c: [-1.4, 2.0, 5.4, 0.0, 1.0, -3.5, 50] }, { f: 2165, c: [-1.2, 2.6, 6.6, 0.0, 1.2, -4.5, 52] }],
  f4: [{ f: 2166, c: [-0.4, 1.6, 9.0, 0.3, 1.5, -22.0, 48] }, { f: 2215, c: [0.9, 1.4, 6.8, 0.2, 1.5, -24.0, 48] }],
};
const rideCam = (f, S) => { const ks = RIDE[S.id], B = boatAt(Math.min(f, 2215)), b = (f - ks[0].f) / (ks[1].f - ks[0].f), t = M.smooth(clamp(b)), c = ks[0].c.map((v, i) => lerp(v, ks[1].c[i], t));
  const o = { pos: [B.x + c[0], c[1], B.z + c[2]], look: [B.x + c[3], c[4], B.z + c[5]], fov: c[6], roll: 0 }; return o; };
const KICKS = [{ f: 1150, a: 0.012 }, { f: 1013, a: 0.03 }, { f: 1030, a: 0.04 }, { f: 739, a: 0.02 }];
const ZOOM = {};
const rawCam = (f) => {
  const S = shotAt(f); let c;
  if (RIDE[S.id]) c = { ...rideCam(f, S) }; else if (S.id === 'thumb') { const B = boatAt(2100); c = { pos: [B.x - 0.7, 1.55, B.z + 3.3], look: [B.x - 0.1, 0.75, B.z - 2.2], fov: 52, roll: 0 }; }
  else c = camFromKeys(CAMS[S.id], f, { creep: 0.0005, kicks: KICKS });
  if (RIDE[S.id]) { c.fov *= 1 - 0.0005 * (f - S.a) * 0.15; }
  c.shadowAt = [c.look[0], 0, c.look[2]];
  c.flash = 0; return c;
};
const prevShot = (S) => SHOTS[SHOTS.indexOf(S) - 1];
// prop inserts: the camera pushes in on the prop that carries the line (never a cut)
const INS = [
  { a: 146, b: 210, loc: 'canal', look: [3.3, 1.65, -16.3], off: [-3.2, -0.2, 3.0], fov: 34 },        // a "P" sign and the boat parked at the door
  { a: 646, b: 686, loc: 'canal', look: [4.95, 2.3, -5.4], off: [-4.6, -0.2, 0.6], fov: 38 },         // the GIETHOORN village sign
  { a: 868, b: 922, loc: 'canal', look: [3.15, 5.0, -9.7], off: [-1.2, -1.2, 3.0], fov: 36 },         // the flag with the goat horns
  { a: 1044, b: 1112, loc: 'canal', look: [4.45, 2.45, -46], off: [-2.6, 0.3, 2.4], fov: 34 },      // the phone: "No road found"
  { a: 1830, b: 1862, loc: 'canal', look: [4.7, 1.45, -7.5], off: [-2.2, 0.0, 3.6], fov: 38 },         // chalkboard: train -> Steenwijk
  { a: 1868, b: 1902, loc: 'canal', look: [4.7, 1.45, -7.5], off: [-2.2, 0.0, 3.6], fov: 38 },         // chalkboard: bus 70
  { a: 1910, b: 1958, loc: 'canal', look: [5.6, 2.62, -7.6], off: [-3.8, -0.5, 1.0], fov: 36 },        // the clock: 10:45
];
const insW = (f, I) => { const n = I.b - I.a, ri = Math.min(28, n * 0.5), ro = Math.min(26, n * 0.45); return M.smooth(ramp(f, I.a, I.a + ri)) * (1 - M.smooth(ramp(f, I.b - ro, I.b))); };
// riding shots glide over (almost) the whole shot so a change of angle around the boat never reads as a cut
const longGlide = (f, S) => { const c = rawCam(f), prev = prevShot(S); if (!prev || prev.loc !== S.loc || S.cut) return c; const e = rawCam(S.a - 1), n = Math.round((S.b - S.a) * 0.92), t = M.smooth(clamp((f - S.a) / n));
  return { ...c, pos: lerp3(e.pos, c.pos, t), look: lerp3(e.look, c.look, t), fov: lerp(e.fov, c.fov, t), roll: lerp(e.roll || 0, c.roll || 0, t) }; };
export const camAt = (f) => {
  const S = shotAt(f), c = RIDE[S.id] ? longGlide(f, S) : glideFrom(rawCam, f, S, prevShot(S));
  for (const I of INS) { const w = insW(f, I); if (w <= 0) continue; const t = ramp(f, I.a, I.b), look = A(I.loc, I.look), k = 1 - 0.14 * t;
    const pos = [look[0] + I.off[0] * k + 0.1 * (t - 0.5), look[1] + I.off[1], look[2] + I.off[2] * k];
    return { ...c, pos: lerp3(c.pos, pos, w), look: lerp3(c.look, look, w), fov: lerp(c.fov, I.fov, w), roll: lerp(c.roll || 0, 0, w), shadowAt: c.shadowAt, ins: w }; }
  return c;
};
// place changes dissolve over 8 frames: first frame of each shot that starts in a new place
const XF = [688, 842, 1468, 1802];
export const xfadeAt = (f) => { for (const a of XF) if (f >= a && f < a + 8) return { from: a - 1, t: M.smooth((f - a + 0.5) / 8) }; return null; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FGLENS = ['ask1', 'cant', 'sail1', 'weird'];
export const dofAt = (f) => { const S = shotAt(f), c = camAt(f); return { focus: Math.min(dist(c.pos, c.look), 60), cinf: lerp(FGLENS.includes(S.id) ? 3 : 0, 8, c.ins || 0), near: FGLENS.includes(S.id) && !(c.ins > 0.3) ? 4 : 1 }; };
export const worldAt = (f) => {
  const S = shotAt(f), W = { loc: S.loc, boat: (f >= 1468 && f < 1960) ? null : boatAt(S.id === 'thumb' ? 2100 : Math.min(f, 2215)), tour: tourAt(f), clock: 45, board: f < 1826 ? 0 : f < 1864 ? 1 : f < 1904 ? 2 : 3 };
  if (S.loc === 'bog') { W.mudOn = f < 1000; W.cut = ramp(f, 1583, 1650); W.build = ramp(f, 1650, 1696); W.bridges = ramp(f, 1744, 1790); W.grass = ramp(f, 1660, 1696); }
  if (f >= 1904 && f < 1964) W.clock = 45;
  return W;
};

// ---------- cards ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra, spec: { who, o, pos, extra } });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1] - 1.069 * s, z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const poolTint = (x, z) => { const w = Math.exp(-(((x - 4.2) / 2.6) ** 2 + ((z + 7.2) / 2.2) ** 2) / 2); return [lerp(0.97, 1.12, w), lerp(0.98, 1.06, w), lerp(1.04, 0.92, w)]; };
const EXTRAS = [['x1', [4.7, QY, 2.4], 0], ['x2', [-4.6, QY, -2.5], 1], ['x3', [4.7, QY, -14.6], 0], ['x4', [-4.6, QY, -13.5], 1], ['x2', [4.8, QY, -27.5], 0], ['x1', [-4.7, QY, -35.5], 1], ['x4', [4.6, QY, -41.0], 0], ['x3', [-4.7, QY, -58], 1]];

const build = (f, T, depth) => {
  const S = shotAt(f), out = [], tint = tintOf(S), c = camAt(f), b0 = LOCX[S.loc], bog = S.loc === 'bog';
  const id = (seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
  const P = (who, o, pos, extra = {}) => out.push(R(T, who, { blink: blinkAt(f, o.seed ?? 3), ...id(o.seed ?? 3), edge: 1, ...o }, [b0 + pos[0], pos[1], pos[2]], { tint, tintRGB: bog ? undefined : poolTint(pos[0], pos[2]), ...(pos[1] === QY ? { ground: QY } : {}), ...extra }));
  const F = (key, draw, pos, s, extra = {}) => out.push(FX(key, draw, [b0 + pos[0], pos[1], pos[2]], s, { tint: '#ffffff', ...extra }));
  const gz = (a, b) => side(c, [a[0] + b0, 0, a[2]], [b[0] + b0, 0, b[2]]);   // gaze toward b as seen from camera c
  const fb = S.id === 'thumb' ? 2100 : f, B = boatAt(fb), BY = boatY(fb), TT = touristTrack(f);
  const spark = (pos, a, s = 0.7) => { if (f >= a) F('sp' + q(((f - a) / 30) % 1, 1), (p) => T.fxSparkle(p, ((f - a) / 30) % 1), pos, s, {}); };
  const excl = (pos, a, d = 24, s = 0.3) => { if (f >= a && f < a + d) F('ex' + q(ramp(f, a, a + 8), 1), (p) => T.fxExcl(p), pos, s * M.back(ramp(f, a, a + 8)), {}); };
  const quest = (pos, a, d = 40, s = 0.3) => { if (f >= a && f < a + d) F('qu' + q(ramp(f, a, a + 8), 1), (p) => T.fxQuest(p), pos, s * M.back(ramp(f, a, a + 8)), {}); };
  // ---- calm extras on the banks (hold still, turn heads to the speaker, wave at the passing boat) ----
  const SPEAK = f >= 299 && f < 600 ? JAAP_P : null;
  const extras = () => { if (bog) return; EXTRAS.forEach(([who, pos, flipSide], i) => {
    const near = Math.abs(pos[2] - B.z) < 6 && ((f >= 1190 && f < 1470) || f >= 1990), seeIt = SPEAK ? gz(pos, SPEAK) * 0.8 : near ? gz(pos, [B.x, 0, B.z]) * 0.8 : ((f + i * 37) % 170 < 22 ? (i % 2 ? -0.6 : 0.6) : 0);
    const stand = f >= 299 && f < 540 && Math.hypot(pos[0] - 3.9, pos[2] + 7.5) < 9;
    P(who, { seed: 20 + i, expr: near ? 'grin' : stand ? 'nervous' : i % 3 ? 'smile' : 'dazed', R: near ? 'wave' : 'hang', wv: f * 0.4, L: i % 2 ? 'hip' : 'hang', look: seeIt, bob: 0, tilt: 0, headTilt: Math.round(1.6 * Math.sin((f + i * 17) * 0.03)) }, pos, { s: 0.98 }); }); };
  extras();
  const suit = (pos, extra = {}) => F('sc', (p) => suitcaseCard(p), [pos[0], pos[1] + 0.77, pos[2]], 0.7, { order: 3, ...extra });
  const jaap = (o = {}, pos = JAAP_P) => P('jaap', { seed: 13, expr: 'smile', L: 'hang', R: 'hang', look: 0, ...o }, pos);
  const tourist = (o = {}, pos = TT.pos, extra = {}) => P('tourist', { seed: 5, expr: 'nervous', L: 'hang', R: 'hang', ...o }, pos, extra);
  const faceJ = (from) => gz(from, JAAP_P), faceT = (from) => gz(from, TOUR_STAND);
  // seated in the boat (hero): scale ~0.66, feet below the deck so the hull hides the legs
  const seated = (o = {}, extra = {}) => { const p = inBoat(B, 0, BOAT_SEAT), s = 0.68; P('tourist', { seed: 5, L: 'hang', R: 'reach', lift: q(0.0, 2), ...o }, [p[0], BY + 0.4 - 0.45 * s, p[1]], { s, blob: false, ...extra }); };
  const heroBoatCargo = () => { if (f < 1160) return; const p = inBoat(B, 0, -1.15); F('scb', (pp) => suitcaseCard(pp), [p[0], BY + 0.4 + 0.74, p[1]], 0.7, { order: 3 }); };
  switch (S.id) {
    case 'hook1': case 'hook2': case 'hook3': {
      if (S.id === 'hook2') { const dx = lerp(1.7, -1.5, M.smooth(ramp(f, 76, 120))); F('dk', (p) => duckCard(p, { beak: 0, bob: q(6 * Math.sin(f * 0.2), 0) }), [dx, 0.35, 0.5], 0.6, { flip: false, blob: false, order: 3 }); }
      break; }
    case 'arrive': {
      if (TT.show) { const lean = -4; tourist({ expr: 'nervous', look: faceJ(TT.pos) * 0.8, step: q(TT.step, 2), tilt: lean, R: 'reach', lift: 0 }, TT.pos);
        const sp = [TT.pos[0], QY, TT.pos[2] + 1.05]; suit(sp, { roll: 0.08 * Math.sin(f * 0.5) + 0.12 }); }
      jaap({ expr: f < 262 ? 'smile' : 'dazed', look: gz(JAAP_P, [TT.pos[0], 0, TT.pos[2]]) * 0.8, ...(f > 250 ? { R: 'hip' } : {}) });
      break; }
    case 'ask1': case 'ask2': {
      const q1 = f >= 299 && f < 320, q2 = f >= 379 && f < 407, toJ = faceJ(TOUR_STAND);
      tourist({ expr: q1 || q2 ? 'nervous' : 'smile', talk: q1 ? tal(f, 299, 320, 2) : q2 ? tal(f, 379, 407, 3) : 0, look: toJ * 0.8, R: q1 ? 'up' : q2 ? 'cheek' : 'hang', L: 'hang', headTilt: nod(f, 299, 3, 0.4), ...(S.id === 'ask2' ? { look: Math.round(Math.sin(f * 0.16) * 3) / 3 } : {}) }, TOUR_STAND);
      suit([TOUR_STAND[0], QY, TOUR_STAND[2] + 1.0]);
      jaap({ expr: f < 379 ? 'smile' : 'dazed', look: gz(JAAP_P, TOUR_STAND) * 0.8, R: 'hip', L: 'hang' });
      break; }
    case 'road1': case 'cant': case 'sail1': case 'weird': case 'name': {
      const jt = f >= 418 && f < 449, cant = f >= 481 && f < 528, sailT = f >= 538 && f < 590, toJ = faceJ(TOUR_STAND), toC = gz(TOUR_STAND, [1.2, 0, TOUR_STAND[2]]);
      const swingDir = gz(JAAP_P, [1.0, 0, JAAP_P[2]]) > 0 ? 'R' : 'L', toBoat = gz(JAAP_P, [DOCKB.x, 0, DOCKB.z]);
      const jPose = jt ? { [swingDir]: 'point', expr: 'grin', talk: tal(f, 418, 449, 1) } : sailT ? { [toBoat > 0 ? 'R' : 'L']: 'point', expr: 'grin', talk: tal(f, 538, 590, 2) } : f >= 601 && f < 688 ? { [swingDir]: 'up', expr: 'grin' } : { R: 'hip', expr: 'smile' };
      jaap({ look: jt ? gz(JAAP_P, TOUR_STAND) * 0.6 : sailT ? toBoat * 0.6 : 0, ...jPose });
      const tp = TT.pos, rr_ = side(c, tp, [1.0, 0, tp[2]]) > 0 ? 'R' : 'L';
      tourist({ expr: cant ? 'shock' : f >= 601 ? 'dazed' : 'dazed', talk: cant ? tal(f, 481, 528, 3) : 0, look: cant ? toC : toJ * 0.8, [rr_]: cant ? 'point' : (f >= 449 && f < 481 ? 'cheek' : 'hang'), headTilt: cant ? nod(f, 481, 3, 0.5) : nod(f, 400, 2, 0.1) }, tp);
      suit([tp[0], QY, tp[2] + 1.0], { roll: cant ? 0.1 * Math.sin((f - 481) * 0.7) : 0 });
      if (cant) excl([tp[0], 2.2, tp[2]], 481, 24, 0.3);
      if (f >= 601 && f < 640) quest([tp[0], 2.5, tp[2]], 606, 36, 0.28);
      if (f >= 643 && f < 688) spark([4.9, 2.9, -5.4], 648, 0.7);
      break; }
    case 'dig1': case 'dig2': {
      const hz = 3.0, k = ramp(f, 722, 746), up = f >= 760 ? ramp(f, 762, 792) : 0, pit = [0, TOP, hz];
      // a patch of dark mud, three settlers digging, a goat that watches
      const dig = (who, pos, seed, ph, lift) => { const t = Math.sin((f + ph) * 0.34); P(who, { seed, expr: lift ? 'shock' : 'smile', R: lift ? 'up' : t > 0.2 ? 'lift' : 'reach', L: lift ? 'up' : 'hang', lift: q(0.1 + 0.15 * (t > 0 ? t : 0), 2), look: gz(pos, pit) * 0.8, tilt: lift ? 0 : q(3 * t, 1) }, pos, { ground: TOP, s: 0.92 });
        if (!lift && f < 760) F('sv' + who, (p) => shovelCard(p), [pos[0] + (pos[0] < 0 ? 0.35 : -0.35), TOP + 0.55 + 0.1 * Math.max(0, t), pos[2]], 0.5, { roll: (pos[0] < 0 ? -1 : 1) * (0.35 + 0.35 * t), order: 4 }); };
      dig('dig1', [-0.95, TOP, hz - 0.5], 31, 0, up > 0.5); dig('dig2', [0.95, TOP, hz - 0.5], 32, 9, up > 0.5); dig('dig3', [0.0, TOP, hz + 1.3], 33, 18, up > 0.5);
      if (f >= 700 && f < 760 && (f % 14) < 7) F('dust' + (Math.floor(f / 14) % 3), (p) => T.fxDust(p, ((f % 14) / 7), '#8a6a4a'), [0.2 * Math.sin(f), TOP + 0.4, hz - 0.2], 0.45, { order: 4 });
      if (f >= 722) F('hn', (p) => goatHorns(p, { k: M.back(k) }), [0, up > 0 ? lerp(TOP + 0.7, 1.9, M.smooth(up)) : TOP + 0.7, up > 0 ? lerp(hz, hz - 1.0, up) : hz], 0.9 * (up > 0 ? lerp(1, 0.55, up) : 1), { order: 3, blob: false });
      F('goat', (p) => goatHead(p, { chew: q(Math.sin(f * 0.5), 1) > 0 ? 1 : 0 }), [2.4, TOP + 0.5, hz + 0.4], 0.65, { blob: false, order: 2 });
      if (f >= 790) quest([2.4, 2.1, hz + 0.4], 796, 44, 0.3);
      if (f >= 740 && f < 800) spark([0, 1.8, hz - 0.2], 742, 0.8);
      break; }
    case 'flag': {
      const toF = gz(JAAP_P, [3.1, 0, -9.7]);
      jaap({ expr: 'grin', [gz(JAAP_P, [3.1, 0, -9.7]) > 0 ? 'R' : 'L']: 'point', look: 0.3 });
      tourist({ expr: f >= 860 ? 'shock' : 'dazed', look: 0.3, [side(c, TT.pos, [3.1, 0, -9.7]) > 0 ? 'R' : 'L']: 'up', talk: 0 }, TT.pos);
      suit([TT.pos[0], QY, TT.pos[2] + 1.0]);
      if (f >= 868) spark([3.2, 5.4, -9.7], 872, 0.9);
      break; }
    case 'bridge1': {
      if (TT.show) { const x = TT.pos[0], stepPh = TT.step; tourist({ expr: f < 960 ? 'smile' : 'grin', step: q(stepPh, 2), look: 0.2, R: 'reach', tilt: x > 0 ? -5 : 5 }, TT.pos);
        const bx = lerp(x, x + (x > 0 ? 0.95 : -0.95) * 0 + 0.95, 1), sp = [clamp(x + 0.95, -5.3, 5.3), bridgeY(clamp(x + 0.95, -5.3, 5.3)) + 0.0, BRIDGES[0]];
        suit(sp, { roll: 0.14 * Math.sin(f * 0.7) }); if ((f % 18) === 3) { /* bump */ } }
      break; }
    case 'bridge2': case 'phone': {
      const x = TT.pos[0], sl = ramp(f, 1013, 1030), sx = lerp(3.0, 5.3, M.smooth(sl)), spin = sl * 7.0;
      // the suitcase rolls away down the slope while he slides after it
      if (f < 1013) { const fx = x + 0.95; suit([fx, bridgeY(fx), BRIDGES[1]], { roll: 0.1 * Math.sin(f * 0.6) }); } else if (f < 1041) { const sx2 = lerp(3.95, 5.3, M.smooth(sl)); suit([sx2, bridgeY(sx2) + 0.3, BRIDGES[1]], { roll: spin }); } else suit([5.3, bridgeY(5.3), BRIDGES[1] - 0.2], { roll: 0.2 });
      if (f < 1041) tourist({ expr: f < 1012 ? 'pained' : 'shock', step: q(TT.step, 2), look: -0.2, R: 'hang', tilt: f < 1012 ? -6 : 0 }, TT.pos, { roll: TT.roll || 0 });
      else { tourist({ expr: f < 1072 ? 'dazed' : 'pained', look: 0.1, R: 'up', L: 'cross', tilt: 5, headTilt: nod(f, 1044, 3, 0.2) }, TT.pos);
        F('ph', (p) => phoneRoad(p, { found: 0, shake: Math.round(Math.sin(f * 0.5) * 2) }), [TT.pos[0] - 0.45, TT.pos[1] + 1.62, TT.pos[2] + 0.1], 0.5, { order: 4 }); }
      if (f >= 999 && f < 1012) excl([TT.pos[0], TT.pos[1] + 2.3, TT.pos[2]], 1000, 12, 0.3);
      if (f >= 1013 && f < 1032) F('ds' + (f % 3), (p) => T.fxDust(p, ramp(f, 1013, 1032), '#e8dcc4'), [sx, bridgeY(sx) + 0.2, BRIDGES[1]], 0.5, { order: 4 });
      if (f >= 1072 && f < 1110) excl([TT.pos[0] - 0.45, TT.pos[1] + 2.4, TT.pos[2]], 1072, 30, 0.28);
      break; }
    case 'boat1': {
      const t = ramp(f, 1138, 1160);
      jaap({ expr: 'grin', R: f < 1130 ? 'reach' : 'hang', L: 'hang', look: gz(JAAP_P, TT.pos || TOUR_STAND) * 0.7, talk: 0 });
      if (f < 1135) F('key', (p) => keyCard(p), [3.15, QY + 1.35, -9.3], 0.32, { order: 4 });
      if (TT.show && TT.mode !== 'boat') tourist({ expr: 'grin', step: q(TT.step || 0, 2), R: f < 1135 ? 'reach' : 'hang', look: 0.3 }, TT.pos, TT.s ? { s: TT.s, blob: false } : {});
      else if (TT.show) seated({ expr: 'grin', look: 0.3 });
      // the suitcase goes in the bow
      if (f < 1150) suit([TOUR_STAND[0], QY, -9.9], {}); else heroBoatCargo();
      if (f >= 1150 && f < 1176) F('sp' + (f % 3), (p) => T.fxSplash ? T.fxSplash(p, ramp(f, 1150, 1176)) : T.fxDust(p, ramp(f, 1150, 1176), '#cfeee8'), [B.x + 0.2, 0.3, B.z + 0.4], 0.6, { order: 4 });
      break; }
    case 'motor': case 'duck': case 'roofs': case 'under': case 'garden': {
      heroBoatCargo();
      const roofs = S.id === 'roofs', under = S.id === 'under' && f >= 1372 && f < 1396, gard = S.id === 'garden', quack = S.id === 'duck';
      const lean = under ? 16 : 0, arm = gard ? 'hang' : 'reach';
      seated({ expr: quack ? 'laugh' : under ? 'whistle' : roofs ? 'smile' : gard ? 'relief' : f < 1200 ? 'grin' : 'smile', look: roofs ? 0.6 : quack ? -0.6 : 0, R: arm, L: gard ? 'hang' : 'hang', tilt: lean, headTilt: under ? 6 : nod(f, 1174, 2, 0.12), lift: 0.1 });
      if (gard) { const p = inBoat(B, 0.7, BOAT_SEAT + 0.15); F('hnd', (pp) => T.fxDrip(pp), [p[0], 0.15, p[1]], 0.3, { order: 4 }); }
      if (quack) { const bp = inBoat(B, -1.15 + 0.1 * Math.sin(f * 0.05), -1.9), flipD = false;
        F('dk', (p) => duckCard(p, { beak: q(Math.abs(Math.sin(f * 0.9)), 1) > 0.5 ? 1 : 0, bob: q(5 * Math.sin(f * 0.18), 0) }), [bp[0], 0.55, bp[1]], 1.0, { flip: flipD, blob: false, order: 3 });
        if (f >= 1236 && f < 1292) F('qk', (p) => bubble(p, 'QUACK!'), [bp[0] - 0.1, 1.25, bp[1]], 0.7 * pop(f, 1236, 8), { order: 5 }); }
      break; }
    case 'p1': case 'p2': case 'p3': case 'p4': case 'p5': {
      const cut = ramp(f, 1583, 1650), front = Math.min(9, -15 + 78 * cut);
      const peatWork = (who, pos, seed, ph, expr) => { const t = Math.sin((f + ph) * 0.3); P(who, { seed, expr, R: t > 0.1 ? 'lift' : 'reach', L: 'hang', lift: q(0.1 + 0.12 * Math.max(0, t), 2), tilt: q(3 * t, 1), look: 0.4 }, pos, { ground: TOP, s: 0.92 }); };
      // diggers: before the channels they cut peat blocks; during the cut they walk along the channel digging it
      if (f < 1583) { peatWork('dig1', [-8.4, TOP, 4.9], 41, 0, 'smile'); peatWork('dig2', [-9.6, TOP, 3.5], 42, 8, 'grin'); peatWork('dig3', [-7.4, TOP, 2.4], 43, 17, 'smile');
        F('stk', (p) => peatStack(p), [-6.4, TOP + 0.95, 1.6], 1.25, { order: 2 }); F('fl', (p) => flame(p, ((f % 30) / 30)), [-5.3, TOP + 0.6, 3.0], 0.75, { order: 4 });
        P('wife', { seed: 44, expr: 'smile', R: 'reach', L: 'hang', lift: q(0.1 + 0.1 * Math.sin(f * 0.25), 2), look: 0.6 }, [-4.4, TOP, 3.6], { ground: TOP, s: 0.9 }); }
      else if (f < 1697) { peatWork('dig1', [-4.35, TOP, front], 41, 0, 'smile'); peatWork('dig2', [-1.65, TOP, Math.min(9, front - 1)], 42, 8, 'grin'); peatWork('dig3', [4.4, TOP, Math.min(9, front + 1)], 43, 17, 'smile');
        if (f >= 1650) { P('wife', { seed: 44, expr: 'joy', R: 'up', L: 'up', look: 0 }, [-6.0, TOP, 5.5], { ground: TOP, s: 0.9 }); } }
      else {   // no room for roads: a cart reaches the channel and has to stop; then a bridge appears and he crosses
        const CZ = 1.5, stopX = -4.55, cx = f < 1744 ? mv(f, 1699, 1730, -9.5, stopX) : f < 1768 ? stopX : mv(f, 1768, 1798, stopX, -2.0), bx = (x) => { const u = Math.min(1, Math.abs((x + 3) / 0.3) / 5.4); const sy = 0.32 * clamp(M.back(ramp(f, 1744, 1784))); return TOP - 0.5 * sy + sy * (0.5 + (2.35 - 0.5) * (1 - u * u)); };
        const y = f >= 1768 && f < 1800 ? bx(cx) : TOP, walking = (f > 1699 && f < 1730) || f >= 1768;
        P('dig2', { seed: 45, expr: f < 1736 ? 'smile' : f < 1768 ? 'shock' : 'joy', step: walking ? q(walkStep(f, 1699, 0.07), 2) : 0, R: 'reach', L: 'hang', look: 0.6, lift: 0 }, [cx - 0.55, y, CZ], { ground: TOP, s: 0.92 });
        F('cart', (p) => cartCard(p, {}), [cx, y + 0.56, CZ], 0.62, { order: 3, blob: false });
        if (f >= 1736 && f < 1768) quest([cx - 0.55, 2.2, CZ], 1738, 30, 0.3);
        if (f >= 1790) spark([cx, 1.6, CZ], 1792, 0.7); }
      break; }
    case 'v1': case 'v2': case 'v3': case 'v4': case 'v5': {
      const toCam = gz(JAAP_P, [c.pos[0], 0, c.pos[2]]);
      const talkJ = S.id === 'v1' ? f < 1816 : true;
      jaap({ expr: f >= 1904 && f < 1964 ? 'shock' : 'grin', look: 0, [S.id === 'v1' ? 'R' : 'L']: S.id === 'v1' ? 'thumb' : (S.id === 'v2' || S.id === 'v3' ? 'point' : 'hang'), ...(S.id === 'v4' ? { R: 'up', L: 'up', expr: 'shock' } : {}), ...(S.id === 'v5' ? { R: f >= 1965 && f < 1992 ? 'reach' : 'wave', wv: f * 0.4, expr: 'grin' } : {}) });
      if (f >= 1990 && f < 2010) F('key', (p) => keyCard(p), [JAAP_P[0] + 0.5, QY + 1.3, JAAP_P[2]], 0.32, { order: 4 });
      if (f >= 1964) { heroBoatCargo(); seated({ expr: 'grin', look: 0.3 }); }
      const TA = tourAt(f) || [];
      if ((S.id === 'v4' || S.id === 'v5') && f >= 1925) for (let i = 0; i < 5; i++) { const tb = TA[i]; if (!tb || tb.z > 4) continue; [['tr1', -0.35], ['tr2', 0.3]].forEach(([w, lx], k) => { const p = inBoat({ x: tb.x, z: tb.z, yaw: 0 }, lx, 0.0 + k * 0.5 - 0.2); P(w, { seed: 50 + i * 2 + k, expr: 'dazed', look: 0, L: 'hang', R: k ? 'cheek' : 'hang', bob: 0, tilt: 0 }, [p[0], boatY(f) + 0.4 - 0.45 * 0.62, p[1]], { s: 0.62, blob: false }); }); }
      break; }
    case 'f1': case 'f2': case 'f3': case 'f4': {
      const t = S.id === 'f1' ? (f < 2050 ? 'look' : 'lookb') : 'x';
      heroBoatCargo();
      if (S.id === 'f2') { seated({ expr: 'grin', look: 0.2, R: 'cross', L: 'cross', tilt: -6, headTilt: -4 }); const hp = inBoat(B, 0.7, BOAT_SEAT + 0.1); F('hnd', (pp) => T.fxDrip(pp), [hp[0], 0.2, hp[1]], 0.3, { order: 4 }); spark([B.x, 1.9, B.z], 2086, 0.8); }
      else if (S.id === 'f1') { seated({ expr: f >= 2048 ? 'dazed' : 'nervous', look: f < 2048 ? -0.7 : 0.7, R: 'reach', lift: 0.05, headTilt: f < 2048 ? -3 : 3 });
        if (f >= 2030 && f < 2078) quest([B.x, 1.9, B.z], 2034, 40, 0.26); }
      else seated({ expr: 'smile_closed', look: 0.2, R: 'hang', L: 'hang', tilt: -4, headTilt: -3 });
      break; }
    case 'thumb': {
      heroBoatCargo(); seated({ expr: 'joy', look: -0.3, R: 'up' }); break; }
  }
  if (depth === 0) {   // a shaped blink (half, shut, shut, half) covers every expression swap
    const prev = [1, 2, 3, 4].map((k) => (f - k >= 0 && shotAt(f - k).id === S.id ? build(f - k, T, 1) : null));
    return out.map((c2) => { if (!c2.spec) return c2; let cur = c2.spec.o.expr, age = -1;
      for (let k = 0; k < 4 && prev[k]; k++) { const pk = prev[k].find((x) => x.spec && x.spec.who === c2.spec.who && x.spec.o.seed === c2.spec.o.seed); if (!pk) break; if (pk.spec.o.expr !== cur) { age = k; break; } cur = pk.spec.o.expr; }
      return age < 0 ? c2 : R(T, c2.spec.who, { ...c2.spec.o, blink: [0.5, 1, 1, 0.5][age] }, c2.spec.pos, c2.spec.extra); });
  }
  return out;
};
export const actorsAt = (f, T) => build(f, T, 0);
export const fxAt = () => [];
