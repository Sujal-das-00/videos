// Longyearbyen — prop cards (design space 600x1000, visual centre ~ (300,500); 1 unit = 0.00225 m x scale). Pure functions of their parameters.
import { INK } from '../../engine/cast/toonbase.js';
import { rr, txt } from '../matera/props.js';
export { rr, txt };
export { shovelCard } from '../giethoorn/props.js';
export { suitcaseCard } from '../airport-esim/props.js';

/** a coffin seen from the side, lying (faces right), from the reference: dark wood body, a slightly overhanging reddish-brown lid with grain and a bevelled edge, three ornate silver handles, a stepped base plinth.
 *  o.shadow: contact shadow, o.snow: snow on the lid, o.pillow / o.belt: the cabin gag */
export const coffinCard = (p, o = {}) => {
  if (o.shadow) p.ell(300, 598, 250, 16, '#1a104044', 0);
  p.poly(rr(58, 566, 542, 594, 5), '#281c20', 8);                                                   // base plinth
  p.poly(rr(70, 540, 530, 570, 4), '#36262a', 7);                                                   // lower step
  p.poly([[78, 474], [522, 474], [530, 548], [70, 548]], '#46302c', 9);                             // body (dark reddish wood)
  for (let i = 0; i < 9; i++) p.stroke([[96 + i * 48, 486 + (i % 3) * 8], [140 + i * 48, 490 + (i % 3) * 8]], 3, '#5e403a');   // wood grain
  p.poly([[52, 478], [78, 450], [522, 450], [548, 478], [524, 486], [76, 486]], '#7a4034', 9);       // lid: overhang + bevel
  p.poly([[84, 458], [516, 458], [530, 474], [70, 474]], '#a0583f', 0);                              // lid top face catching the light
  for (let i = 0; i < 7; i++) p.stroke([[110 + i * 56, 462], [150 + i * 56, 466]], 3, '#b86a4c');    // lid grain
  for (const x of [150, 300, 450]) { p.poly(rr(x - 40, 504, x + 40, 534, 7), '#120e14', 6); p.arc(x, 520, 26, 12, 190, 350, 7, '#dfe3ee'); p.dot(x - 30, 516, 6, '#f2f5fb'); p.dot(x + 30, 516, 6, '#f2f5fb'); p.stroke([[x - 20, 520], [x + 20, 520]], 3, '#9aa2b4'); }
  if (o.pillow) { p.poly(rr(92, 432, 176, 470, 18), '#ffffff', 8); p.stroke([[104, 446], [164, 446]], 4, '#bcd'); }
  if (o.belt) { p.poly(rr(296, 424, 336, 560, 6), '#d94a3c', 6); p.poly(rr(292, 486, 340, 508, 4), '#c9ccd4', 5); }
  if (o.snow) p.poly([[88, 456], [130, 436], [470, 436], [512, 456], [470, 448], [130, 448]], '#f4f6ff', 4);
};
/** a flat baggage trolley (faces right) */
export const trolleyCard = (p) => {
  p.poly(rr(60, 600, 540, 640, 12), '#d9a441', 9); p.stroke([[70, 600], [70, 470]], 14, '#6a6f7a'); p.stroke([[70, 470], [30, 470]], 14, '#6a6f7a');
  for (const x of [150, 450]) { p.ell(x, 672, 34, 34, '#2a2a30', 8); p.ell(x, 672, 11, 11, '#aab', 3); }
  p.poly(rr(60, 640, 540, 656, 4), '#8a5a1a', 4);
};
/** a wheelchair seen from the side (faces right); a blanketed, sick seated figure is drawn by a character card on top */
export const wheelchairCard = (p) => {
  p.stroke([[170, 520], [170, 760], [380, 760]], 16, '#6a6f7a'); p.stroke([[170, 520], [120, 450]], 14, '#6a6f7a'); p.stroke([[170, 700], [410, 700], [440, 780]], 14, '#6a6f7a');
  p.arc(220, 800, 100, 100, 0, 360, 14, '#2a2a30'); p.ell(220, 800, 14, 14, '#2a2a30', 3);
  p.ell(440, 836, 30, 30, '#2a2a30', 7);
};
/** a miner's helmet with a lamp (hangs on a cross) */
export const helmetCard = (p, o = {}) => { const g = o.glow || 0;
  p.poly([[190, 520], [210, 430], [390, 430], [410, 520]], '#f2c230', 10); p.poly(rr(170, 514, 430, 542, 10), '#d9a010', 8); p.ell(300, 462, 34, 24, '#fff8d0', 6); if (g) p.ell(300, 462, 34 + 8 * g, 24 + 6 * g, '#ffffff66', 0); };
/** a glass sample vial with a green glow (the virus the scientists hope to find) */
export const vialCard = (p, o = {}) => { const k = o.k ?? 1;
  p.poly(rr(250, 360, 350, 380, 5), '#8a929a', 6); p.poly(rr(262, 380, 338, 640, 22), '#e6f4f8', 8); p.poly(rr(268, 520 - 80 * k, 332, 634, 16), '#5fe06a', 4); p.ell(298, 560, 16, 16, '#d8ffd0', 0); p.stroke([[282, 400], [282, 500]], 6, '#ffffffaa'); };
/** a round green germ with spikes; o.sleep = eyes shut + a small smile */
export const germCard = (p, o = {}) => { const { sleep = 1, bob = 0 } = o, cx = 300, cy = 520 + bob;
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; p.stroke([[cx + Math.cos(a) * 80, cy + Math.sin(a) * 80], [cx + Math.cos(a) * 118, cy + Math.sin(a) * 118]], 12, '#3a9a46'); p.dot(cx + Math.cos(a) * 124, cy + Math.sin(a) * 124, 14, '#3a9a46'); }
  p.ell(cx, cy, 92, 88, '#6fd25e', 9); p.ell(cx - 28, cy - 30, 22, 14, '#b8f0a8', 0);
  if (sleep) { p.stroke([[cx - 46, cy - 6], [cx - 20, cy + 2]], 7); p.stroke([[cx + 20, cy + 2], [cx + 46, cy - 6]], 7); p.arc(cx, cy + 22, 16, 10, 20, 160, 6, INK); }
  else { p.dot(cx - 30, cy - 6, 11, '#fff'); p.dot(cx + 30, cy - 6, 11, '#fff'); p.dot(cx - 28, cy - 4, 5, INK); p.dot(cx + 32, cy - 4, 5, INK); p.arc(cx, cy + 26, 22, 14, 20, 160, 7, INK); } };
/** an ice cube with a sleeping germ inside (insert prop) */
export const iceCard = (p, o = {}) => { p.poly(rr(110, 330, 490, 700, 44), '#bfe8f8', 11); p.poly(rr(134, 354, 466, 676, 34), '#dff4fc', 4);
  p.poly([[150, 380], [250, 372], [190, 470]], '#ffffff', 0); p.stroke([[400, 380], [440, 450]], 8, '#ffffffcc');
  const g = p.g; g.save(); g.translate(0, 0); germCard(p, { sleep: 1, bob: -10 }); g.restore();
  for (const [x, y] of [[160, 710], [300, 730], [430, 712]]) p.poly([[x - 22, y - 16], [x + 22, y - 16], [x, y + 46]], '#bfe8f8', 6); };
/** a thermometer with the mercury low (cold) */
export const thermoCard = (p, o = {}) => { const k = o.k ?? 0.2;
  p.poly(rr(262, 280, 338, 700, 38), '#f4f8ff', 9); p.ell(300, 726, 54, 54, '#e8453c', 9); p.poly(rr(288, 700 - 360 * k, 312, 726, 10), '#e8453c', 0);
  for (let i = 0; i < 6; i++) p.stroke([[262, 340 + i * 60], [286, 340 + i * 60]], 5); };
/** a white cross with a snow cap and a gold plate (foreground dressing) */
export const crossCard = (p, o = {}) => { p.poly(rr(262, 380, 338, 880, 6), '#f4f1ea', 10); p.poly(rr(190, 470, 410, 540, 6), '#f4f1ea', 10); p.poly(rr(266, 384, 334, 876, 2), '#f4f1ea', 0);
  p.poly([[184, 466], [200, 440], [400, 440], [416, 466]], '#ffffff', 6); p.poly([[256, 376], [272, 346], [328, 346], [344, 376]], '#ffffff', 6);
  if (o.plate) { p.poly(rr(268, 560, 332, 620, 6), '#e8c25a', 5); txt(p, o.plate, 300, 592, 22, INK, null, 0); } };
/** a small name tag on the chest */
export const nameTag = (p, s = 'ROLF') => { p.poly(rr(140, 440, 460, 560, 16), '#ffffff', 10); txt(p, s, 300, 500, 70, '#1d2b3a', null, 0); };
/** a wooden board sign with big letters (hangs over the hut door) */
export const boardSign = (p, s, bg = '#f4f1ea') => { p.poly(rr(20, 420, 580, 580, 14), bg, 11); txt(p, s, 300, 500, s.length > 9 ? 64 : 90, '#241726', null, 0); };
/** a thumbs-up burst / zzz are engine fx (T.fxZ); this is a sun disc for the warm shot */
export const sunCard = (p) => { p.ell(300, 500, 120, 120, '#ffe27a', 0); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; p.stroke([[300 + Math.cos(a) * 150, 500 + Math.sin(a) * 150], [300 + Math.cos(a) * 210, 500 + Math.sin(a) * 210]], 14, '#ffd24a'); } };
/** a bird (side), flaps with t */
export const birdCard = (p, o = {}) => { const w = Math.sin((o.t || 0) * 9) * 50; p.stroke([[160, 500 - w], [300, 540], [440, 500 - w]], 18, '#2a2f46'); p.ell(300, 546, 26, 22, '#2a2f46', 0); };

/** a tall fence post with a snow cap and a loop of rope: the blurred foreground object (reads as a post, never as a box) */
export const postCard = (p) => { p.poly(rr(262, 250, 338, 960, 8), '#8a5a34', 10); p.poly([[250, 258], [262, 224], [338, 224], [350, 258]], '#f4f6ff', 7); };
/** a travel brochure the tourist waves around (cover: a cartoon cross + question) */
export const brochureCard = (p) => { p.poly(rr(170, 380, 430, 700, 14), '#ffffff', 10); p.poly(rr(190, 400, 410, 520, 8), '#6fb8e8', 4); p.stroke([[300, 540], [300, 640]], 14, '#241726'); p.stroke([[260, 570], [340, 570]], 14, '#241726'); txt(p, 'VISIT!', 300, 450, 62, '#fff', null, 0); };
/** a thought cloud holding a striped deckchair under a palm and a sun: "no work" is the dream */
export const dreamCard = (p) => { const blobs = [[170, 560, 112, 92], [300, 470, 132, 112], [430, 560, 112, 92], [300, 610, 150, 82]];
  for (const [x, y, rx, ry] of blobs) p.ell(x, y, rx, ry, '#ffffff', 10); for (const [x, y, rx, ry] of blobs) p.ell(x, y, rx - 5, ry - 5, '#ffffff', 0);
  p.ell(430, 440, 40, 40, '#ffd24a', 6);
  p.stroke([[222, 640], [236, 560], [226, 480]], 18, '#8a5a34'); for (const [dx, dy] of [[-80, -10], [-50, -50], [0, -64], [56, -44], [84, 0]]) p.stroke([[226, 480], [226 + dx, 480 + dy], [226 + dx * 1.2, 480 + dy + 40]], 16, '#3f9a4a');
  p.poly([[310, 520], [350, 500], [430, 610], [392, 632]], '#e8453c', 7); p.poly([[330, 512], [350, 502], [372, 534], [352, 546]], '#ffffff', 0); p.poly([[392, 632], [380, 606], [470, 606], [470, 632]], '#ffffff', 7); p.poly([[400, 632], [392, 612], [420, 612], [430, 632]], '#e8453c', 0);
  p.stroke([[392, 632], [380, 672]], 8, '#8a5a34'); p.stroke([[466, 632], [476, 672]], 8, '#8a5a34'); };
