// "Don't tip in Japan" — shot plan timed to voice.mp3 (38.27 s = 1148 frames @ 30 fps). See PLAN.md.
// Phrase times (s): 0.00-3.03 hook | 3.42-4.25 finish dinner | 4.46-5.74 leave cash | 5.89-6.47 walk out | 6.83-10.88 waiter sprinting |
// 11.24-12.12 not angry | 12.49-13.48 thinks you forgot | 13.94-15.18 taxis | 15.51-18.48 coins back | 18.82-19.18 Why? |
// 19.54-23.75 standard / not a favor | 24.14-28.32 service charge | 28.71-32.93 tour guide + envelope | 33.31-35.15 best tip? |
// 35.58-36.35 Two words | 36.79-38.10 Arigatou gozaimasu.
// SCREEN-RIGHT NOTE: with the camera looking toward +z (izakaya shots) screen-right is -x, so "running right" = decreasing x.
import { M, camFromKeys, idle, blinkAt, q, clamp, lerp, ramp } from '../../engine/motion.js';

export const FPS = 30, TOTAL = 1148, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 100, light: 'dusk' },
  { id: 'dinner', a: 101, b: 199, light: 'dusk' },
  { id: 'chase', a: 200, b: 329, light: 'night' },
  { id: 'thinks', a: 330, b: 411, light: 'night' },
  { id: 'taxi', a: 412, b: 559, light: 'night' },
  { id: 'standard', a: 560, b: 719, light: 'warm' },
  { id: 'service', a: 720, b: 849, light: 'warm' },
  { id: 'guide', a: 850, b: 989, light: 'gold' },
  { id: 'payoff', a: 990, b: 1147, light: 'sunset' },
  { id: 'thumb', a: 5000, b: 5000, light: 'dusk' },   // thumbnail still (frame 5000), not part of the video
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 2];
export const smooth = M.smooth;
const L3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const seg = (f, a, b, v0, v1, ease = M.smooth) => lerp(v0, v1, ease(ramp(f, a, b)));

// ---------- lights ----------
export const LIGHTS = {
  dusk: { az: 205, el: 9, sky: '#ffb48a', ground: '#6a4a58', hemi: 1.45, sun: '#ff9a5a', sunI: 2.9, fog: '#f2b08c', fogNear: 50, fogFar: 560,
    skyTop: '#4a5aa8', skyHor: '#ffb27c', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.18, gain: '#fff0e4', vig: 0.26, shadowExt: 26, tint: '#ffe2cc' },
  night: { az: 60, el: 32, sky: '#6577cc', ground: '#2c2c52', hemi: 1.45, sun: '#8fa6ff', sunI: 1.6, fog: '#222c58', fogNear: 36, fogFar: 420,
    skyTop: '#0c1440', skyHor: '#4a4a96', sat: 1.22, gain: '#eef0ff', vig: 0.3, shadowExt: 26, tint: '#c6d0ff' },
  warm: { az: 40, el: 13, sky: '#e8a47e', ground: '#5a3f4a', hemi: 1.45, sun: '#ffc27a', sunI: 2.6, fog: '#e6a47e', fogNear: 50, fogFar: 520,
    skyTop: '#3a4a98', skyHor: '#f0a070', sat: 1.16, gain: '#fff1e2', vig: 0.26, shadowExt: 26, tint: '#ffe8d0' },
  gold: { az: 300, el: 16, sky: '#f6b9a0', ground: '#6a5048', hemi: 1.4, sun: '#ffcf8a', sunI: 2.9, fog: '#f6c4a0', fogNear: 60, fogFar: 640,
    skyTop: '#7a78c8', skyHor: '#ffc08a', sunDisc: '#fff3d0', sunSize: 0.003, sat: 1.2, gain: '#fff2e0', vig: 0.24, shadowExt: 26, tint: '#fff0dc' },
  sunset: { az: 284, el: 5, sky: '#f2a888', ground: '#5a4458', hemi: 1.35, sun: '#ff9a5a', sunI: 2.8, fog: '#f0a888', fogNear: 200, fogFar: 2400,
    skyTop: '#5a3f9a', skyHor: '#ff8a5a', sunDisc: '#fff0c8', sunSize: 0.004, sat: 1.22, gain: '#fff0e0', vig: 0.26, shadowExt: 30, tint: '#ffe6d0' },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
// SR: screen-right is -x whenever the camera looks toward +z.
const CAMS = {
  hook: [   // camera AHEAD of the runners looking back (+x) so they stack in depth in the narrow frame
    { f: 0, pos: [-20.6, 1.5, 1.1], look: [-18.1, 1.5, 1.4], fov: 31 },
    { f: 24, pos: [-21.0, 1.6, 1.2], look: [-18.6, 1.5, 1.4], fov: 31 },
    { f: 100, pos: [-37.5, 4.2, 3.4], look: [-21.5, 1.4, 1.6], fov: 40 },
  ],
  dinner: [
    { f: 101, pos: [7.6, 1.6, 0.6], look: [3.0, 1.35, 5.8], fov: 36 },
    { f: 130, pos: [6.6, 1.55, 1.6], look: [3.0, 1.3, 5.6], fov: 32 },
    { f: 133, pos: [4.6, 1.5, 3.4], look: [3.6, 0.95, 5.6], fov: 28, ease: 'easeOut' },
    { f: 172, pos: [4.2, 1.35, 3.8], look: [3.6, 0.95, 5.6], fov: 26 },
    { f: 176, pos: [4.0, 1.4, 1.6], look: [1.0, 1.3, 5.6], fov: 36, ease: 'easeOut' },
    { f: 199, pos: [-1.0, 1.5, 1.0], look: [-3.0, 1.35, 5.6], fov: 36 },
  ],
  chase: [   // starts at the doorway for the burst-out, then swings ahead of the runners (they stack in depth)
    { f: 200, pos: [-2.6, 0.95, 3.0], look: [-1.6, 1.3, 8.0], fov: 38 },
    { f: 228, pos: [-9.0, 1.0, 2.4], look: [-5.0, 1.3, 6.2], fov: 34 },
    { f: 262, pos: [-20.0, 1.2, 6.2], look: [-11.0, 1.3, 6.2], fov: 36 },
    { f: 329, pos: [-22.5, 2.2, 6.4], look: [-12.5, 1.3, 6.0], fov: 36 },
  ],
  thinks: [
    { f: 330, pos: [-7.6, 1.5, 0.8], look: [-11.6, 1.4, 5.9], fov: 42 },
    { f: 372, pos: [-8.0, 1.5, 1.6], look: [-11.2, 1.45, 5.8], fov: 36 },
    { f: 374, pos: [-8.3, 1.55, 3.4], look: [-10.6, 1.5, 5.8], fov: 26, ease: 'easeOut' },
    { f: 411, pos: [-8.9, 1.55, 3.7], look: [-10.9, 1.5, 5.8], fov: 23 },
  ],
  taxi: [   // from the front-left of the car (north side): the open cabin shows the driver
    { f: 412, pos: [37.8, 1.8, 7.6], look: [32.4, 1.0, 3.2], fov: 42 },
    { f: 462, pos: [37.0, 1.6, 7.0], look: [32.7, 1.1, 3.2], fov: 36 },
    { f: 466, pos: [36.0, 1.5, 6.0], look: [33.0, 1.05, 3.4], fov: 28, ease: 'easeOut' },
    { f: 500, pos: [35.6, 1.45, 6.2], look: [33.2, 1.1, 3.8], fov: 24 },
    { f: 506, pos: [35.3, 1.4, 6.6], look: [33.5, 1.2, 4.2], fov: 22, ease: 'easeOut' },
    { f: 559, pos: [35.0, 1.4, 6.8], look: [33.5, 1.2, 4.2], fov: 20 },
  ],
  standard: [
    { f: 560, pos: [0.4, 1.55, 2.2], look: [-0.5, 1.5, 6.2], fov: 40 },
    { f: 600, pos: [3.6, 1.7, 1.6], look: [-0.5, 1.4, 6.4], fov: 42 },
    { f: 666, pos: [4.4, 1.6, 1.6], look: [-0.4, 1.4, 6.4], fov: 40 },
    { f: 719, pos: [-3.6, 1.7, 1.8], look: [-0.4, 1.4, 6.4], fov: 42 },
  ],
  service: [
    { f: 720, pos: [47.5, 1.6, 1.0], look: [44.0, 1.5, 6.4], fov: 38 },
    { f: 760, pos: [45.2, 1.5, 1.2], look: [44.4, 1.4, 6.0], fov: 32 },
    { f: 849, pos: [44.8, 1.45, 3.2], look: [44.4, 1.4, 6.0], fov: 26 },
  ],
  guide: [
    { f: 850, pos: [69.0, 7.5, -1.5], look: [65.5, 2.8, 10.0], fov: 44 },
    { f: 920, pos: [67.4, 2.0, 3.6], look: [65.2, 1.4, 9.0], fov: 34, ease: 'smooth' },
    { f: 989, pos: [66.4, 1.5, 5.4], look: [65.0, 1.35, 9.2], fov: 24 },
  ],
  payoff: [   // on the south sidewalk, camera on the road looking -z: the gap in the skyline frames Mt Fuji behind them
    { f: 990, pos: [25.4, 1.55, -0.2], look: [23.7, 1.5, -5.5], fov: 42 },
    { f: 1050, pos: [25.2, 1.5, -0.8], look: [23.7, 1.5, -5.5], fov: 37 },
    { f: 1100, pos: [24.8, 1.5, -1.2], look: [23.7, 1.5, -5.5], fov: 40 },
    { f: 1147, pos: [24.2, 3.2, 3.0], look: [40, 24, -330], fov: 50, ease: 'smooth' },
  ],
};
CAMS.thumb = [{ f: 5000, pos: [-21.6, 1.4, 1.3], look: [-15.4, 1.6, 1.6], fov: 49 }];
const KICKS = [{ f: 10, a: 0.03 }, { f: 204, a: 0.05 }, { f: 337, a: 0.03 }, { f: 480, a: 0.03 }, { f: 1068, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), K = CAMS[S.id];
  const c = camFromKeys(K, f, { creep: 0.0006, kicks: S.id === 'hook' || S.id === 'chase' || S.id === 'thinks' || S.id === 'taxi' ? KICKS : [] });
  c.flash = f >= 200 && f < 207 ? (1 - (f - 200) / 7) * 0.9 : 0;
  c.shadowAt = c.look;
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = {
  hook: (f) => [-18.2 - f * 0.07, 1.4, 1.2],
  dinner: (f) => (f < 130 ? [2.8, 1.4, 5.2] : f < 175 ? [3.6, 0.9, 5.5] : [2.4 - (f - 175) * 0.06, 1.4, 5.2]),
  chase: (f) => (f < 232 ? [-1.6 - 0.1 * Math.max(0, f - 204), 1.3, 6.2] : [-9.5 - Math.max(0, f - 200) * 0.035, 1.3, 6.4]),
  thinks: (f) => [-10.8, 1.4, 5.8],
  taxi: (f) => (f < 462 ? [33.3, 1.2, 4.3] : [33.9, 1.1, 4.7]),
  standard: (f) => [-0.4, 1.4, 6.4],
  service: (f) => [44.4, 1.4, 5.8],
  guide: (f) => [65.2, 1.4, 9.2],
  payoff: (f) => [23.7, 1.4, -5.4],
  thumb: (f) => [-17.0, 1.4, 1.3],
};
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  let cinf = { hook: lerp(12, 3, M.smooth(ramp(f, 20, 100))), dinner: 8, chase: 9, thinks: 9, taxi: f < 462 ? 6 : 12, standard: 8, service: 11, guide: 8, payoff: f > 1100 ? lerp(8, 0, M.smooth(ramp(f, 1100, 1135))) : 10, thumb: 2 }[S.id];
  if (S.id === 'hook' && f > 60) cinf = 3;
  if (S.id === 'payoff' && f > 1130) return { focus: 80, cinf };
  return { focus: dist(C.pos, FOCUS[S.id](f)), cinf };
};

// ---------- world state ----------
export const worldAt = (f) => ({ taxiDoor: f < 412 ? 0 : M.back(ramp(f, 414, 436)) * (f > 548 ? 1 - ramp(f, 548, 559) : 1) });

// ---------- actors ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FXC = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const runStep = (f, rate) => q((f * rate) % 1, 2);

export const actorsAt = (f, T) => {
  const S = shotAt(f), L = LIGHTS[S.light], tint = L.tint, out = [];
  const P = (who, o, pos, extra = {}) => out.push(R(T, who, { blink: blinkAt(f, o.seed ?? 3), ...o }, pos, { tint, ...extra }));
  const id = (seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
  const tour = (o, pos, extra) => P('tourist', { seed: 5, ...o }, pos, extra);
  const wait = (o, pos, extra) => P('waiter', { seed: 8, ...o }, pos, extra);
  switch (S.id) {
    case 'hook': {
      const tx = -18 - f * 0.07, wx = -9 - f * 0.085;
      tour({ expr: 'shock', look: 0.8, facing: 0.5, step: runStep(f, 0.07 * 4), tilt: 6, bob: q(0.012 * Math.abs(Math.sin(f * 0.7)), 3), L: 'up', R: 'hang' }, [tx, 0, 1.2]);
      wait({ expr: 'rage', look: -0.8, facing: -0.3, step: runStep(f, 0.085 * 4), tilt: 8, bob: q(0.014 * Math.abs(Math.sin(f * 0.7 + 1)), 3), R: 'up', L: 'hang' }, [wx, 0, 1.9]);
      out.push(FXC('bills' + q(f * 0.1, 1), (p) => T.fxBills(p, 3, 0.9 + 0.1 * Math.sin(f * 0.3)), [wx + 0.15, 2.45 + 0.05 * Math.sin(f * 0.4), 1.9], 0.45));
      if (f > 30) out.push(FXC('sw' + q((f % 24) / 24, 1), (p) => T.fxSweat(p, (f % 24) / 24), [tx + 0.4, 1.85, 1.2], 0.35));
      out.push(FXC('sp' + q((f % 12) / 12, 1), (p) => T.fxSpeed(p, (f % 12) / 12), [wx + 1.4, 1.0, 1.9], 1.3, { flip: true }));
      P('tourB', { seed: 21, expr: 'shock', L: 'cheek', R: 'cheek', facing: -0.3 }, [-13, 0, 5.8]);
      P('tourC', { seed: 22, expr: 'laugh', L: 'belly', R: 'belly', ...id(2) }, [-27, 0, 5.9]);
      break;
    }
    case 'dinner': {
      const tx = f < 173 ? 2.6 : 2.6 - (f - 173) * 0.07;
      const walking = f >= 173;
      const pat = f < 133 ? q(Math.abs(Math.sin(f * 0.35)) * 0.012, 3) : 0;
      const reach = f >= 140 && f < 160;
      tour({ expr: f < 133 ? 'relief' : walking ? 'whistle' : 'grin', look: -0.4, ...(walking ? { step: runStep(f, 0.05 * 4), L: 'hang', R: 'hang' } : { ...id(5), L: 'belly', R: reach ? 'point' : 'belly', bob: pat, tilt: 0 }) }, [tx, 0, 5.0]);
      wait({ expr: 'smile_closed', look: -0.5, ...id(8), L: 'hang', R: 'hang' }, [-1.6, 0, 7.4]);
      if (f >= 150) { const t = ramp(f, 150, 168); out.push(FXC('bill1' + q(t, 1), (p) => T.fxBill(p, 0.3), [lerp(3.0, 3.55, M.easeOut(t)), lerp(1.22, 0.9, M.easeOut(t)), 5.4], lerp(0.3, 0.2, t))); }
      P('chef', { seed: 12, expr: 'smile', ...id(12) }, [1.2, 0, 7.6]);
      break;
    }
    case 'chase': {
      const wt = Math.max(0, f - 204), wx = -1.6 - wt * 0.1, wz = f < 214 ? lerp(7.9, 6.0, M.easeOut(ramp(f, 204, 214))) : 6.0;
      const tx = -9.5 - Math.max(0, f - 200) * 0.035;
      tour({ expr: 'whistle', look: -0.5, step: runStep(f, 0.035 * 4), L: 'hang', R: 'hang', bob: q(0.006 * Math.sin(f * 0.4), 3) }, [tx, 0, 6.4]);
      if (f >= 204) {
        wait({ expr: 'rage', look: -0.8, facing: -0.3, step: runStep(f, 0.09 * 4), tilt: 9, bob: q(0.014 * Math.abs(Math.sin(f * 0.7)), 3), R: 'up', L: 'hang' }, [wx, 0, wz]);
        out.push(FXC('bills' + q(f * 0.1, 1), (p) => T.fxBills(p, 3, 0.9), [wx - 0.12, 2.45, wz], 0.45));
        out.push(FXC('sp' + q((f % 12) / 12, 1), (p) => T.fxSpeed(p, (f % 12) / 12), [wx + 1.3, 1.0, wz], 1.3, { flip: true }));
        if (f < 220) out.push(FXC('puff' + q((f - 204) / 16, 2), (p) => { p.g.translate(150, 700); T.fxPuff(p, (f - 204) / 16); }, [-1.4, 0, 7.6], 0.6));
      } else wait({ expr: 'shock', L: 'hang', R: 'up' }, [-1.6, 0, 7.8]);
      P('tourB', { seed: 21, expr: 'shock', L: 'cheek', R: 'cheek' }, [-12.5, 0, 7.2]);
      break;
    }
    case 'thinks': {
      const t0 = ramp(f, 330, 352), t1 = ramp(f, 372, 392);
      const tExpr = f < 352 ? 'shock' : f < 372 ? 'nervous' : 'relief';
      tour({ expr: tExpr, look: f < 372 ? 0.6 : 0.4, facing: 0.2, ...id(5), L: f > 372 ? 'wave' : 'hang', R: 'hang', wv: f * 0.4 }, [-12.6, 0, 5.9]);
      wait({ expr: f < 372 ? 'relief_open' : 'grin', look: -0.6, bob: q(0.016 * Math.abs(Math.sin(f * 0.5)) * (1 - 0.7 * t1), 3), tilt: q(f < 372 ? -3 : 0, 1), R: 'up', L: 'hang', headTilt: q(f > 372 ? 4 * Math.sin(f * 0.15) : 0, 1) }, [-10.5, 0, 5.8]);
      out.push(FXC('bills2' + q(f * 0.1, 1), (p) => T.fxBills(p, 3, 0.8), [-10.65, 2.3 + 0.03 * Math.sin(f * 0.3), 5.8], 0.42));
      if (f >= 337 && f < 365) out.push(FXC('ex' + q((f - 337) / 28, 1), (p) => T.fxExcl(p), [-12.6, 2.55, 5.9], 0.35 * M.back(ramp(f, 337, 345))));
      if (f >= 340 && f < 372) out.push(FXC('sw' + q(((f - 340) % 20) / 20, 1), (p) => T.fxSweat(p, ((f - 340) % 20) / 20), [-12.2, 1.85, 5.9], 0.32));
      if (f >= 374) out.push(FXC('sp' + q(((f - 374) / 20) % 1, 1), (p) => T.fxSparkle(p, ((f - 374) / 20) % 1), [-10.7, 1.9, 5.8], 0.9));
      break;
    }
    case 'taxi': {
      const out_ = ramp(f, 424, 446);
      const tx = lerp(31.0, 33.9, M.smooth(out_)), tz = lerp(3.9, 4.7, M.smooth(out_));
      const handing = f >= 470 && f < 492, ret = f >= 500 && f < 536;
      tour({ expr: f < 500 ? 'relief' : f < 540 ? 'shock' : 'relief_open', look: -0.5, ...id(5), L: 'hang', R: handing ? 'reach' : 'hang', lift: 0.1, step: out_ > 0 && out_ < 1 ? runStep(f, 0.06) : 0 }, [tx, 0, tz]);
      P('driver', { seed: 15, expr: f < 470 ? 'smile' : f < 500 ? 'grin' : 'relief_open', look: 0.3, ...id(15), L: 'hang', R: f >= 492 ? 'reach' : 'hang', lift: 0.2 }, [32.4, 0.35, 3.05], { s: 0.52, blob: false });
      if (handing) { const t = ramp(f, 470, 492); out.push(FXC('bt' + q(t, 1), (p) => T.fxBill(p, 0.3), L3([tx - 0.4, 1.35, tz], [32.5, 1.0, 3.0], M.smooth(t)), 0.22)); }
      if (f >= 492 && f < 500) out.push(FXC('bt2', (p) => T.fxBill(p, 0.3), [32.5, 1.0, 2.1], 0.22));
      if (ret) for (let i = 0; i < 3; i++) { const t = clamp(ramp(f, 500 + i * 6, 520 + i * 6)); out.push(FXC('coin' + i + q(t, 1), (p) => T.fxCoin(p, t * 2 + i), L3([32.45, 1.0, 3.0], [33.6, 1.15 + 0.25 * Math.sin(t * Math.PI), 4.4], M.easeOut(t)), 0.2)); }
      if (f >= 536) for (let i = 0; i < 3; i++) out.push(FXC('coinr' + i, (p) => T.fxCoin(p, 2 + i), [33.7 + (i - 1) * 0.14, 1.1, 4.5], 0.2));
      if (f >= 520) out.push(FXC('sp2' + q(((f - 520) / 24) % 1, 1), (p) => T.fxSparkle(p, ((f - 520) / 24) % 1), [33.7, 1.5, 4.5], 0.9));
      break;
    }
    case 'standard': {
      const bow = f >= 596 && f < 640 ? Math.sin(ramp(f, 596, 640) * Math.PI) * 32 : 0;
      const shake = f >= 668 && f < 712 ? 6 * Math.sin((f - 668) * 0.55) : 0;
      const offering = f >= 668;
      wait({ expr: f < 566 ? 'smile_closed' : offering ? 'smile_closed' : 'smile_closed', look: -0.3, tilt: q(bow, 0), headTilt: q(shake, 1), ...(offering ? { L: 'cross', R: 'cross' } : { L: 'hang', R: 'hang', bob: id(8).bob }) }, [0.5, 0, 6.4]);
      tour({ expr: f < 586 ? 'nervous' : f < 666 ? 'relief' : 'nervous', look: 0.5, facing: 0.2, ...id(5), L: 'hang', R: offering ? 'reach' : 'hang', lift: 0.1 }, [-0.8, 0, 5.9]);
      if (f >= 564 && f < 596) out.push(FXC('q' + q(M.back(ramp(f, 564, 574)), 1), (p) => T.fxQuest(p), [-0.8, 2.55 + 0.06 * Math.sin(f * 0.4), 5.9], 0.4 * M.back(ramp(f, 564, 574))));
      if (f >= 600 && f < 664) out.push(FXC('spk' + q(((f - 600) / 30) % 1, 1), (p) => T.fxSparkle(p, ((f - 600) / 30) % 1), [0.5, 1.7, 6.3], 1.1));
      if (offering) out.push(FXC('bt3', (p) => T.fxBill(p, 0.2), [-0.2 + 0.12 * Math.sin((f - 668) * 0.55), 1.5, 6.0], 0.22));
      break;
    }
    case 'service': {
      const bowD = f >= 725 && f < 770 ? Math.sin(ramp(f, 725, 770) * Math.PI) * 28 : 0;
      P('doorman', { seed: 31, expr: 'smile_closed', tilt: q(bowD, 0), ...(f < 725 || f >= 770 ? id(31) : {}), L: 'hang', R: 'hang' }, [43.6, 0, 6.5]);
      const tick = ramp(f, 790, 826);
      out.push(FXC('rc' + q(tick, 2), (p) => T.fxReceipt(p, tick), [44.7, 0.55 + 0.02 * Math.sin(f * 0.07), 5.2], 1.0, { shadow: false }));
      if (f >= 826) out.push(FXC('spk2' + q(((f - 826) / 24) % 1, 1), (p) => T.fxSparkle(p, ((f - 826) / 24) % 1), [44.7, 1.4, 5.1], 1.3));
      break;
    }
    case 'guide': {
      const env = ramp(f, 925, 955), recv = f >= 952;
      const bow = recv && f < 990 ? Math.sin(ramp(f, 952, 989) * Math.PI) * 30 : 0;
      P('guide', { seed: 41, expr: 'grin', look: 0, ...id(41), tilt: q(bow, 0), R: 'up', L: f >= 925 ? 'reach' : 'hang', wv: f * 0.25 }, [65.3, 0, 9.3]);
      P('tourA', { seed: 42, expr: 'relief', look: -0.5, ...id(42), L: f >= 915 ? 'reach' : 'hang', R: f >= 915 ? 'reach' : 'hang', lift: 0.05 }, [66.7, 0, 7.9]);
      P('tourB', { seed: 43, expr: 'grin', look: -0.2, ...id(43), L: 'point', R: 'hang' }, [64.2, 0, 7.6]);
      P('tourC', { seed: 44, expr: 'smile', look: 0.2, ...id(44), L: 'hang', R: 'hang' }, [68.2, 0, 8.4]);
      if (f >= 925) { const t = env; out.push(FXC('env' + q(t, 1), (p) => T.fxEnvelope(p), L3([66.4, 1.15, 7.9], [65.6, 1.15, 9.2], M.smooth(t)), 0.3)); }
      if (f >= 955) out.push(FXC('spk3' + q(((f - 955) / 24) % 1, 1), (p) => T.fxSparkle(p, ((f - 955) / 24) % 1), [65.4, 1.7, 9.2], 1.0));
      break;
    }
    case 'thumb': {   // thumbnail: shocked tourist front-left, furious waiter with flying bills behind-right
      tour({ expr: 'shock', look: 0.8, facing: 0.5, tilt: 6, step: 0.2, L: 'up', R: 'up', blink: 0 }, [-18.3, 0, 1.15]);
      wait({ expr: 'rage', look: -0.8, facing: -0.3, tilt: 9, step: 0.35, R: 'up', L: 'hang', blink: 0 }, [-14.9, 0, 2.45]);
      out.push(FXC('tb', (p) => T.fxBills(p, 3, 1.0), [-14.9, 2.5, 2.8], 0.5));
      out.push(FXC('tb2', (p) => T.fxBill(p, 0.7), [-16.6, 3.1, 1.9], 0.36));
      out.push(FXC('tb3', (p) => T.fxBill(p, -0.5), [-17.2, 2.6, 2.3], 0.3));
      out.push(FXC('tsw', (p) => T.fxSweat(p, 0.4), [-18.3, 2.0, 0.55], 0.4));
      out.push(FXC('tsw2', (p) => T.fxSweat(p, 0.9), [-18.3, 1.7, 1.75], 0.3));
      out.push(FXC('tsp', (p) => T.fxSpeed(p, 0.3), [-13.4, 1.0, 2.45], 1.4, { flip: true }));
      break;
    }
    case 'payoff': {
      const bow = f >= 1110 ? Math.sin(ramp(f, 1110, 1140) * Math.PI) * 32 : 0, held = f >= 1138 ? 0 : bow;
      const qz = f < 1060;
      tour({ expr: f < 1060 ? 'nervous' : f < 1100 ? 'smile' : 'relief', look: -0.6, ...(f >= 1110 ? {} : id(5)), tilt: q(f >= 1110 ? held : 0, 0), L: 'hang', R: 'hang' }, [24.1, 0, -5.4]);
      wait({ expr: f < 1060 ? 'smile_closed' : 'grin', look: 0.6, ...(f >= 1110 ? {} : id(8)), tilt: q(f >= 1110 ? held : 0, 0), L: 'hang', R: 'hang' }, [23.3, 0, -5.5]);
      if (f >= 996 && f < 1050) out.push(FXC('q2' + q(f / 6, 0), (p) => T.fxQuest(p), [24.1, 2.6 + 0.05 * Math.sin(f * 0.3), -5.4], 0.4));
      if (f >= 1090) out.push(FXC('hs' + q(((f - 1090) / 30) % 1, 1), (p) => T.fxSparkle(p, ((f - 1090) / 30) % 1), [23.7, 1.7, -5.4], 1.8));
      if (f >= 1112 && f < 1148) out.push(FXC('ht' + q(((f - 1112) / 30) % 1, 1), (p) => T.fxHeart(p, ((f - 1112) / 30) % 1), [23.7, 2.4, -5.4], 0.5));
      break;
    }
  }
  return out;
};
export const fxAt = () => [];
