// ENGINE CARD TEST: the beaver standing next to Sam (scale + card check). Replaced by the real shot plan once the voice exists.
import { M, camFromKeys, idle, blinkAt, q } from '../../engine/motion.js';
import { drawBeaver } from '../../characters/simclaire-beaver/beaver.js';
import { ICON } from '../../characters/simclaire-beaver/brand-data.js';
const iconImg = await new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = ICON; });
export const FPS = 30, TOTAL = 300, DECK = 0;
export const SHOTS = [{ id: 'main', a: 0, b: 299, light: 'gold', loc: 'piazza' }];
export const shotAt = () => SHOTS[0];
export const smooth = M.smooth;
export const setup = (T) => { T.OUTFITS.sam = { tunic: '#2f7fd0', skin: '#ffffff', cap: '#d8362a', pack: '#f2a62c' }; };
export const LIGHTS = { gold: { az: 50, el: 52, sky: '#e8f2ff', ground: '#c9a070', hemi: 1.05, sun: '#fff0d0', sunI: 2.6, fog: '#f4e6cc', fogNear: 70, fogFar: 600, skyTop: '#2f86e8', skyHor: '#d8ecff', sat: 1.2, vig: 0.26, shadowExt: 22, tint: '#ffffff', ink: 0 } };
export const lightFor = (S) => ({ ...LIGHTS[S.light] });
export const camAt = (f) => { const c = camFromKeys([{ f: 0, pos: [0, 1.3, 7.2], look: [0, 1.1, 0], fov: 34 }, { f: 299, pos: [0, 1.3, 7.2], look: [0, 1.2, 0], fov: 34 }], f, {}); c.flash = 0; c.shadowAt = [0, 0, 0]; return c; };
export const dofAt = () => ({ focus: 7.2, cinf: 5 });
export const worldAt = () => ({ loc: 'piazza' });
export const actorsAt = (f, T) => {
  const i = idle(f, 5), j = idle(f, 9);
  const sam = { key: 'sam' + q(i.bob, 3) + blinkAt(f, 5), draw: (p) => T.romanFront(p, 'sam', { seed: 5, expr: 'grin', blink: blinkAt(f, 5), bob: q(i.bob, 3), tilt: q(i.tilt, 1) }), x: -0.75, y: 0, z: 0, tint: '#fff' };
  const o = { pose: 'logo', expr: 'happy', blink: blinkAt(f, 9) ? 1 : 0, bob: q(8 + 8 * Math.sin(f * 0.1), 0), tilt: q(1.5 * Math.sin(f * 0.07), 1), tail: q(8 * Math.sin(f * 0.2), 0), headTilt: q(j.headTilt, 1), screen: 'back' };
  const beaver = { key: 'bv' + JSON.stringify(o), draw: (p) => drawBeaver(p.g, { ...o, iconImg }), x: 0.42, y: 0, z: 0, tint: '#fff' };
  return [sam, beaver];
};
export const fxAt = () => [];
