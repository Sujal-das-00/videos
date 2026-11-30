// {{TITLE}} — shot plan timed to voice.mp3. Everything here is a pure function of the frame number.
// 1) put voice.mp3 + script.txt in this folder   2) python3 tools/timing.py videos/{{SLUG}}/voice.mp3 videos/{{SLUG}}/script.txt --out videos/{{SLUG}}/work
// 3) set TOTAL = round(seconds * 30) and write one shot per phrase (see videos/japan-tipping/story.js for a full example)
// SCREEN-RIGHT NOTE: when the camera looks toward +z, screen-right is -x.
import { M, camFromKeys, idle, blinkAt, q, clamp, lerp, ramp } from '../../engine/motion.js';

export const FPS = 30, TOTAL = 300, DECK = 0;
export const SHOTS = [
  { id: 'main', a: 0, b: 299, light: 'day' },
  { id: 'thumb', a: 5000, b: 5000, light: 'day' },     // thumbnail still (frame 5000), not part of the video
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[0];
export const smooth = M.smooth;

export const LIGHTS = {
  day: { az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.3, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 60, fogFar: 700,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, vig: 0.2, shadowExt: 18, tint: '#ffffff' },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

const CAMS = {
  main: [
    { f: 0, pos: [0, 1.6, 6], look: [0, 1.4, 0], fov: 36 },
    { f: 299, pos: [1.5, 1.7, 4.5], look: [0, 1.4, 0], fov: 30 },
  ],
  thumb: [{ f: 5000, pos: [0, 1.6, 4], look: [0, 1.5, 0], fov: 38 }],
};
export const camAt = (f) => { const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, {}); c.flash = 0; c.shadowAt = c.look; return c; };
export const dofAt = (f) => ({ focus: Math.hypot(...camAt(f).pos.map((v, i) => v - [0, 1.4, 0][i])), cinf: 4 });
export const worldAt = (f) => ({});

const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
export const actorsAt = (f, T) => {
  const i = idle(f, 5), tint = LIGHTS.day.tint;
  return [R(T, 'tourist', { seed: 5, expr: f < 150 ? 'neutral' : 'grin', blink: blinkAt(f, 5), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }, [0, 0, 0], { tint })];
};
export const fxAt = () => [];
