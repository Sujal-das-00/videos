// Matera — prop cards (design space 600x1000 like the characters; 1 design unit = 0.00225 m x scale). All pure functions of their parameters.
import { INK } from '../../engine/cast/toonbase.js';

export const rr = (x0, y0, x1, y1, r) => { const pts = [], c = [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]]; for (const [cx, cy, a] of c) for (let k = 0; k <= 6; k++) { const t = (a + k * 15) * Math.PI / 180; pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } return pts; };
export const txt = (p, s, x, y, size, fill = '#fff', stroke = INK, lw = 14, font = 'Arial Black, Arial') => { const g = p.g; g.save(); g.font = `900 ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); g.restore(); };
/** world position of a design-space point of a card placed at mesh position P (x,y,z) with scale s (cards face the camera, so x is horizontal) */
export const dp = (P, s, dx, dy, flip = false) => [P[0] + (flip ? -1 : 1) * (dx - 300) * 0.00225 * s, P[1] + (1000 - dy) * 0.00225 * s - 0.05625 * s, P[2]];

const GREY = '#a39588', GREYD = '#7d7065', BELLY = '#d8ccbc';

// ------------------------------------------------------------------ chicken (side view, faces right), drawn at (cx,cy) with scale sc
export const chicken = (p, cx, cy, sc = 1, o = {}) => {
  const { flap = 0, col = '#fbf6ea', dark = '#e6dcc6', beakOpen = 0, look = 0 } = o, X = (x) => cx + x * sc, Y = (y) => cy + y * sc, ol = Math.max(4, 9 * sc);
  p.poly([[X(-62), Y(-8)], [X(-120), Y(-70)], [X(-96), Y(-10)], [X(-132), Y(-30)], [X(-70), Y(20)]], dark, ol);             // tail feathers
  for (const s of [-1, 1]) { const kx = X(-8 + s * 20), kick = flap > 0 ? 0 : 0; p.stroke([[kx, Y(44)], [kx + 4 * sc, Y(98)]], 9 * sc, '#e8982a'); p.stroke([[kx + 4 * sc, Y(98)], [kx + 22 * sc, Y(104)]], 8 * sc, '#e8982a'); }
  p.ell(X(0), Y(0), 72 * sc, 54 * sc, col, ol);                                                                              // body
  p.ell(X(66), Y(-34), 44 * sc, 40 * sc, col, ol);                                                                           // head (merged neck)
  p.poly([[X(92), Y(-40)], [X(124), Y(-30 + beakOpen * 4)], [X(92), Y(-24)]], '#f2a63a', ol * 0.7);                           // beak
  p.poly([[X(44), Y(-70)], [X(54), Y(-96)], [X(64), Y(-76)], [X(76), Y(-98)], [X(82), Y(-68)]], '#d7352f', ol * 0.7);           // comb
  p.ell(X(96), Y(-14), 8 * sc, 14 * sc, '#d7352f', ol * 0.5);                                                                 // wattle
  p.dot(X(74 + look * 4), Y(-42), 7 * sc, INK); p.dot(X(76 + look * 4), Y(-44), 2.4 * sc, '#fff');
  const w = flap * 60 * sc; p.poly([[X(-30), Y(-14)], [X(-10), Y(-36 - w)], [X(38), Y(-22 - w * 0.6)], [X(24), Y(20)], [X(-26), Y(24)]], dark, ol * 0.8);   // wing
};

// ------------------------------------------------------------------ donkey (side view, faces right; use the actor's flip to face left)
// o: pose 'stand'|'sit', step 0..1 (walk phase), headUp 0..1 (looks up), eye 'open'|'lid'|'wide', load {table,bed,hens(0-3)}, squat 0..1 (knees buckling), bob px, hop {hen index->px lift}
export const donkey = (p, o = {}) => {
  const { pose = 'stand', step = 0, headUp = 0, eye = 'open', load = {}, squat = 0, bob = 0, ears = 0, chew = 0, mouth = 0, sway = 0 } = o;
  const g = p.g, sit = pose === 'sit', gy = 905, by = 690 + squat * 38 + bob;
  const body = GREY, dark = GREYD;
  const leg = (x, ph, front) => { const sw = Math.sin((step + ph) * Math.PI * 2), lift = Math.max(0, Math.cos((step + ph) * Math.PI * 2)) * 16 * (step ? 1 : 0), top = by + 52, bot = gy - lift - squat * 10;
    p.line([[x, top], [x + sw * 22 * (step ? 1 : 0), bot - 14]], dark, 32);
    p.poly([[x - 17 + sw * 22 * (step ? 1 : 0), bot - 20], [x + 19 + sw * 22 * (step ? 1 : 0), bot - 20], [x + 21 + sw * 22 * (step ? 1 : 0), bot], [x - 19 + sw * 22 * (step ? 1 : 0), bot]], '#3a302c', 9); };
  p.rot = null;
  // tail
  const tail = (tx, ty) => { p.stroke([[tx, ty], [tx - 36, ty + 70], [tx - 40 + sway * 10, ty + 128]], 14, dark); p.stroke([[tx, ty], [tx - 36, ty + 70], [tx - 40 + sway * 10, ty + 128]], 5, '#cbbfb2'); p.ell(tx - 40 + sway * 10, ty + 140, 14, 26, '#3a302c', 6); };
  if (!sit) {
    tail(122, by - 36);
    leg(188, 0.5, false); leg(432, 0.5, true);                           // far legs first
  }
  // body (sit: tilted about the front hooves)
  if (sit) p.rot = [-0.42, 430, gy];
  if (sit) tail(122, by - 20 + 6);
  p.ell(300, by, 188, 104, body, 11);
  p.clip([[110, by + 40], [490, by + 40], [490, by + 130], [110, by + 130]], () => p.ell(300, by + 6, 176, 98, BELLY, 0));
  p.ell(300, by, 188, 104, null, 11);
  // load strapped on the back (table upside down, bed on its legs, hens on the bed)
  const top = by - 96 - squat * 0;
  if (load.table) { p.poly(rr(180, top - 28, 424, top + 4, 8), '#a8743c', 9); for (const x of [200, 404]) { p.line([[x, top - 28], [x + (x < 300 ? -8 : 8), top - 128]], '#8a5a2c', 16); } p.stroke([[190, top - 120], [412, top - 120]], 8, '#6a4220'); }
  if (load.bed) { const by2 = top - 128; p.poly(rr(176, by2 - 44, 434, by2 + 6, 10), '#eeeadf', 9); p.poly(rr(176, by2 - 44, 232, by2 - 4, 10), '#e0a0a0', 7); p.poly(rr(160, by2 - 78, 188, by2 + 14, 6), '#7a4a2a', 8); p.poly(rr(424, by2 - 66, 450, by2 + 14, 6), '#7a4a2a', 8); }
  const hens = load.hens || 0, hy = top - 128 - 44;
  for (let i = 0; i < hens; i++) { const lift = (load.henLift && load.henLift[i]) || 0; chicken(p, 232 + i * 82, hy - 36 - lift, 0.5, { flap: lift > 0 ? 0.6 : 0, col: ['#fbf6ea', '#d9a066', '#f4efe2'][i % 3] }); }
  if (load.table) { p.stroke([[180, top - 6], [432, top - 6]], 8, '#c9a26a'); p.stroke([[300, by - 100], [300, by - 60]], 6, '#c9a26a'); }
  // neck + head (tilt up when looking up)
  const hu = headUp, hrot = -hu * 0.6, headC = [455, by - 120];
  p.poly([[372, by - 70], [412, by - 168], [470, by - 140], [452, by - 24]], body, 11);
  for (let i = 0; i < 6; i++) p.poly([[388 + i * 6, by - 104 - i * 12], [378 + i * 6, by - 114 - i * 12], [394 + i * 6, by - 118 - i * 12]], '#5a4c44', 5);   // mane
  p.rot = sit ? [-0.42, 430, gy] : null;
  const rotHead = (x, y) => [headC[0] + (x - headC[0]) * Math.cos(hrot) - (y - headC[1]) * Math.sin(hrot), headC[1] + (x - headC[0]) * Math.sin(hrot) + (y - headC[1]) * Math.cos(hrot)];
  // draw the head with an extra local rotation by pre-rotating points manually
  const hx = (x, y) => rotHead(x, y + (by - 690));
  const hp = (pts) => pts.map(([x, y]) => hx(x, y));
  const eC = (cx, cy, rx, ry, rot = 0, n = 28) => { const a = rot * Math.PI / 180, o2 = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, x = rx * Math.cos(t), y = ry * Math.sin(t); o2.push([cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]); } return o2; };
  // ears behind the head
  const ew = ears * 10;
  p.poly(hp(eC(470, 420 - ew, 17, 58, -14 + ears * 10)), body, 8); p.poly(hp(eC(470, 424 - ew, 8, 40, -14 + ears * 10)), '#e2b6a6', 0);
  p.poly(hp(eC(506, 412 - ew, 17, 60, 8 + ears * 6)), dark, 8); p.poly(hp(eC(506, 418 - ew, 8, 42, 8 + ears * 6)), '#e2b6a6', 0);
  p.poly(hp(eC(512, 510, 66, 44, 24)), body, 10);                                       // skull / cheek
  p.poly(hp(eC(562, 550 + mouth * 4, 44, 32, 20)), BELLY, 9);                           // muzzle
  p.dot(...hx(582, 540), 6, INK); p.dot(...hx(560, 532), 5, INK);                      // nostril
  p.stroke(hp([[548, 572 + mouth * 6], [574, 580 + mouth * 8], [596, 566]]), 5, INK);   // mouth line
  const e = hx(520, 498);
  if (eye === 'lid') { p.ell(e[0], e[1], 15, 12, '#fff', 5); p.dot(e[0] + 2, e[1] + 3, 7, INK); p.poly([[e[0] - 20, e[1] - 16], [e[0] + 20, e[1] - 12], [e[0] + 20, e[1] - 1], [e[0] - 20, e[1] - 2]], body, 5); p.stroke([[e[0] - 22, e[1] - 1], [e[0] + 20, e[1] - 1]], 6, INK); }
  else if (eye === 'wide') { p.ell(e[0], e[1], 20, 22, '#fff', 6); p.dot(e[0] + 3, e[1] - 3, 8, INK); }
  else { p.ell(e[0], e[1], 15, 17, '#fff', 5); p.dot(e[0] + 3 + hu * 2, e[1] - hu * 4, 7, INK); }
  p.stroke(hp([[430, 462], [458, 472]]), 8, '#5a4c44');                                  // forelock
  p.rot = null;
  if (sit) {
    // front legs straight, haunch + hind foot on the ground
    p.rot = null;
    for (const x of [404, 452]) { p.line([[x, by + 50], [x, gy - 14]], x === 404 ? dark : '#8f8277', 32); p.poly([[x - 18, gy - 20], [x + 20, gy - 20], [x + 22, gy], [x - 20, gy]], '#3a302c', 9); }
    p.ell(176, gy - 62, 92, 66, body, 10); p.poly(rr(120, gy - 20, 290, gy, 8), '#3a302c', 8);
    p.ell(176, gy - 62, 92, 66, null, 10);
  }
  p.rot = null;
  if (!sit) { leg(228, 0, false); leg(392, 0, true); }
};

// ------------------------------------------------------------------ small props
export const tableCard = (p) => { p.poly(rr(60, 400, 540, 450, 10), '#b07a3e', 10); for (const x of [96, 504]) p.poly([[x - 18, 446], [x + 18, 446], [x + 14, 700], [x - 14, 700]], '#8a5a2c', 9); p.stroke([[110, 425], [490, 425]], 6, '#d4a468'); };
export const bedCard = (p) => { p.poly(rr(70, 520, 530, 610, 12), '#eeeadf', 10); p.poly(rr(70, 520, 190, 590, 12), '#e0a0a0', 8); p.poly(rr(50, 470, 90, 700, 8), '#7a4a2a', 9); p.poly(rr(510, 500, 550, 700, 8), '#7a4a2a', 9); p.poly(rr(70, 610, 530, 650, 8), '#a8743c', 9); p.stroke([[220, 560], [500, 560]], 6, '#cfc9ba'); };
export const suitcase = (p, o = {}) => { const c = o.col || '#c0453a'; p.poly(rr(130, 480, 470, 760, 26), c, 11); p.stroke([[130, 580], [470, 580]], 8, '#00000033'); p.poly(rr(250, 430, 350, 490, 20), null, 10); p.stroke([[250, 480], [250, 440], [350, 440], [350, 480]], 14, INK); for (const x of [190, 410]) p.stroke([[x, 500], [x, 740]], 10, '#00000030'); p.ell(300, 620, 18, 18, '#e8c04a', 6); };
export const bundle = (p) => { p.ell(300, 560, 160, 140, '#c9b27a', 11); p.stroke([[170, 560], [430, 560]], 10, '#8a6a3a'); p.stroke([[300, 430], [300, 690]], 10, '#8a6a3a'); p.ell(300, 420, 30, 24, '#c9b27a', 8); };
export const keyCard = (p, k = 0) => { p.ell(220, 500, 52, 52, '#f2c94c', 9); p.ell(220, 500, 20, 20, null, 8); p.poly(rr(262, 490, 460, 514, 6), '#f2c94c', 9); p.poly(rr(404, 508, 424, 560, 4), '#f2c94c', 8); p.poly(rr(440, 508, 458, 548, 4), '#f2c94c', 8); };
export const noticeCard = (p, o = {}) => { const g = p.g; p.poly(rr(110, 300, 490, 720, 12), '#f6efd9', 10); txt(p, o.t1 || 'EVERYBODY', 300, 390, 66, '#b02a2a', null); txt(p, o.t2 || 'OUT!', 300, 480, 96, '#b02a2a', null);
  for (let i = 0; i < 4; i++) p.stroke([[170, 560 + i * 36], [430 - (i % 2) * 50, 560 + i * 36]], 9, '#9d927a'); p.dot(300, 322, 12, '#555'); };
export const scrollCard = (p, o = {}) => { p.poly(rr(120, 330, 480, 700, 10), '#f2e6c4', 10); p.ell(300, 330, 190, 26, '#e8d6a0', 9); p.ell(300, 700, 190, 26, '#e8d6a0', 9); txt(p, o.t || 'LAW', 300, 470, 120, '#6a4a2a', null); for (let i = 0; i < 3; i++) p.stroke([[190, 560 + i * 36], [410 - (i % 2) * 40, 560 + i * 36]], 8, '#a8946a'); p.ell(400, 660, 28, 28, '#c0302c', 7); };
export const stampTool = (p, o = {}) => { p.poly(rr(230, 360, 370, 420, 24), '#2e4a8a', 10); p.poly([[290, 420], [310, 420], [316, 560], [284, 560]], '#8a5a2c', 9); p.poly(rr(215, 560, 385, 620, 10), '#2a2630', 10); if (o.ink) p.poly(rr(222, 600, 378, 620, 6), '#d62b2b', 0); };
export const stampMark = (p, o = {}) => { const g = p.g; g.save(); g.translate(300, 500); g.rotate(o.rot ?? -0.18); g.globalAlpha = o.a ?? 1; const c = o.col || '#d62b2b'; g.lineWidth = 16; g.strokeStyle = c; g.beginPath(); rr(-250, -90, 250, 90, 18).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke(); txt(p, o.t || 'SHAME', 0, 6, o.size || 150, c, null); g.restore(); };
export const paperStack = (p, o = {}) => { p.poly(rr(130, 520, 470, 700, 8), '#fbf7ea', 9); p.poly(rr(150, 500, 450, 680, 8), '#f6efd9', 8); for (let i = 0; i < 4; i++) p.stroke([[190, 550 + i * 28], [410 - (i % 2) * 40, 550 + i * 28]], 7, '#9d927a'); if (o.stamp) stampMark(p, { t: 'DENIED', size: 80, rot: -0.15, col: '#d62b2b' }); };
export const hammerCard = (p, rot = 0) => { const g = p.g; g.save(); g.translate(300, 500); g.rotate(rot); p.poly(rr(-12, -10, 12, 220, 5), '#8a5a2c', 9); p.poly(rr(-80, -62, 80, 12, 12), '#7a7a82', 10); g.restore(); };
export const mallet = (p, rot = 0) => { const g = p.g; g.save(); g.translate(300, 500); g.rotate(rot); p.poly(rr(-12, -10, 12, 240, 5), '#8a5a2c', 9); p.poly(rr(-70, -90, 70, 0, 14), '#b07a3e', 10); g.restore(); };
export const easel = (p, o = {}) => { const prog = o.prog ?? 1; p.stroke([[300, 330], [220, 900]], 18, '#6a4220'); p.stroke([[300, 330], [380, 900]], 18, '#6a4220'); p.stroke([[300, 330], [300, 880]], 14, '#8a5a2c');
  p.poly(rr(170, 380, 430, 700, 8), '#fffdf5', 10);
  const g = p.g; g.save(); g.beginPath(); rr(176, 386, 424, 694, 4).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
  g.fillStyle = '#bfe0f4'; g.fillRect(176, 386, 248, 150 * prog); g.fillStyle = '#e2b574'; const t = 300 + 394 * 0; if (prog > 0.2) { g.beginPath(); g.moveTo(176, 694); g.lineTo(176, 560); g.lineTo(240, 520); g.lineTo(300, 548); g.lineTo(364, 500); g.lineTo(424, 540); g.lineTo(424, 694); g.fill(); }
  if (prog > 0.5) { g.fillStyle = '#4a3a34'; for (const [x, y] of [[230, 590], [290, 600], [350, 580], [388, 610]]) { g.beginPath(); g.arc(x, y, 12, Math.PI, 0); g.lineTo(x + 12, y + 28); g.lineTo(x - 12, y + 28); g.fill(); } }
  g.restore(); p.poly(rr(170, 380, 430, 700, 8), null, 10); };
export const clockCard = (p, o = {}) => { const g = p.g, a = o.h ?? 0, m = o.m ?? 0; p.ell(300, 500, 170, 170, '#fffaf0', 14); p.ell(300, 500, 150, 150, '#f3ead3', 5); for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2; p.stroke([[300 + Math.sin(t) * 126, 500 - Math.cos(t) * 126], [300 + Math.sin(t) * 142, 500 - Math.cos(t) * 142]], 8); }
  p.stroke([[300, 500], [300 + Math.sin(a) * 78, 500 - Math.cos(a) * 78]], 13); p.stroke([[300, 500], [300 + Math.sin(m) * 112, 500 - Math.cos(m) * 112]], 9); p.dot(300, 500, 12);
  if (o.web) { for (let i = 0; i < 5; i++) p.stroke([[430, 380], [430 - i * 34, 380 + i * 22]], 3, '#ffffffcc'); } };
export const calendarCard = (p, label) => { p.poly(rr(110, 300, 490, 720, 22), '#ffffff', 11); p.poly(rr(110, 300, 490, 400, 22), '#d53b34', 11); txt(p, label, 300, 560, label.length > 3 ? 150 : 190, INK, null); p.dot(190, 320, 10, '#fff'); p.dot(410, 320, 10, '#fff'); };
export const plaque = (p, o = {}) => { p.poly(rr(60, 330, 540, 700, 26), '#c8a64a', 14); p.poly(rr(86, 356, 514, 674, 16), '#e8cf7a', 6); p.ell(300, 440, 54, 54, '#4f9bd6', 8); p.arc(300, 440, 54, 20, 0, 360, 5, '#ffffff'); p.stroke([[246, 440], [354, 440]], 5, '#ffffff'); p.stroke([[300, 386], [300, 494]], 5, '#ffffff');
  txt(p, 'WORLD', 300, 548, 58, '#5a3f12', null); txt(p, 'HERITAGE', 300, 606, 58, '#5a3f12', null); if (o.shine) { p.stroke([[100, 380], [200, 346]], 10, '#ffffffaa'); } };
export const hotelSign = (p, o = {}) => { p.stroke([[110, 320], [300, 320]], 14, '#3a3a3a'); p.stroke([[250, 320], [250, 380]], 8, '#3a3a3a'); p.stroke([[470, 320], [470, 380]], 8, '#3a3a3a'); p.poly(rr(200, 380, 520, 560, 18), '#7a1f2b', 11); txt(p, 'HOTEL', 360, 450, 86, '#f6e7b4', null); p.ell(360, 524, 22, 14, '#f6e7b4', 0); p.stroke([[300, 524], [420, 524]], 6, '#f6e7b4'); };
export const busCard = (p, o = {}) => { const w = o.w ?? 0; p.poly(rr(40, 420, 560, 700, 40), '#f0b030', 12); p.poly(rr(70, 450, 530, 560, 16), '#bfe6ff', 8); for (const x of [185, 300, 415]) p.stroke([[x, 452], [x, 558]], 8); p.poly(rr(40, 640, 560, 676, 8), '#3a3a3a', 0); for (const x of [150, 450]) { p.ell(x, 700, 52, 52, '#2a2a2a', 10); p.ell(x, 700, 22, 22, '#b9b9b9', 5); } p.poly(rr(500, 580, 548, 620, 6), '#fff6a8', 6); txt(p, 'MATERA', 300, 605, 46, INK, null); };
export const planeCard = (p) => { p.poly([[40, 520], [90, 470], [470, 470], [560, 520], [470, 560], [90, 560]], '#f4f6f8', 11); p.poly([[40, 470], [120, 420], [150, 470]], '#3b7fd0', 9); p.poly([[240, 520], [380, 520], [310, 660], [260, 660]], '#d9dee4', 9); p.poly([[240, 470], [380, 470], [330, 380], [290, 380]], '#d9dee4', 9); for (let i = 0; i < 6; i++) p.ell(150 + i * 52, 505, 12, 12, '#7ec4f4', 4); };
export const signBari = (p, o = {}) => { p.poly(rr(60, 400, 540, 540, 14), '#1f5fbf', 11); txt(p, o.t || 'BARI', 300, 470, 96, '#fff', null); p.poly(rr(274, 540, 326, 760, 4), '#555', 8); };
export const cameraCard = (p, flash = 0) => { p.poly(rr(130, 440, 470, 640, 28), '#2a2630', 11); p.poly(rr(130, 440, 470, 500, 28), '#c8c8d0', 8); p.ell(300, 550, 70, 70, '#1a1a22', 10); p.ell(300, 550, 40, 40, '#4a6a9a', 6); p.dot(284, 534, 10, '#ffffff'); p.poly(rr(380, 410, 440, 442, 6), '#c8c8d0', 7); if (flash) p.ell(300, 550, 70 + 120 * flash, 70 + 120 * flash, `rgba(255,255,255,${1 - flash})`, 0); };
export const paletteCard = (p) => { p.ell(300, 520, 150, 110, '#c9955a', 11); p.ell(360, 560, 28, 22, '#fff', 6); for (const [x, y, c] of [[230, 490, '#d62b2b'], [280, 450, '#f2c94c'], [350, 470, '#2f7fd0'], [405, 515, '#3d9a52'], [215, 555, '#ffffff']]) p.dot(x, y, 20, c); };
export const brushCard = (p) => { p.poly(rr(290, 330, 310, 700, 5), '#8a5a2c', 8); p.poly([[284, 330], [316, 330], [312, 280], [288, 280]], '#c8c8d0', 7); p.poly([[288, 280], [312, 280], [300, 230]], '#d62b2b', 7); };
export const cloud = (p, o = {}) => { const t = o.t ?? 0; for (const [x, y, r] of [[240, 520, 70], [320, 490, 90], [400, 520, 70], [320, 560, 60]]) p.ell(x, y, r * (0.5 + t * 0.5), r * 0.8 * (0.5 + t * 0.5), `rgba(255,255,255,${(1 - t * 0.6)})`, 0); };
export const dustPuff = (p, k = 0) => { const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = 60 + 190 * k; p.ell(300 + Math.cos(a) * r, 560 + Math.sin(a) * r * 0.5, 80 + 50 * k, 60 + 36 * k, '#e6dac4', 0); } g.restore(); };
export const weedClump = (p) => { for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.28; p.stroke([[300, 700], [300 + Math.cos(a) * 90 + (i % 2 ? 14 : -14), 700 + Math.sin(a) * 160]], 14, '#4a8a36'); } };
export const pillow = (p) => { p.poly(rr(110, 450, 490, 620, 60), '#ffffff', 11); p.stroke([[170, 480], [430, 480]], 6, '#dfe6ee'); };
export const wateringCan = (p) => { p.poly(rr(160, 500, 400, 700, 20), '#5a8a9a', 10); p.stroke([[400, 560], [520, 480]], 22, '#5a8a9a'); };
export const sparkleBurst = (p, k = 0) => { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + k, r = 70 + 150 * k, s = 26 * (1 - k * 0.6); p.poly([[300 + Math.cos(a) * r, 500 + Math.sin(a) * r - s], [300 + Math.cos(a) * r + s * 0.4, 500 + Math.sin(a) * r], [300 + Math.cos(a) * r, 500 + Math.sin(a) * r + s], [300 + Math.cos(a) * r - s * 0.4, 500 + Math.sin(a) * r]], '#fff3b0', 5); } };
export const noteMoney = (p) => { p.poly(rr(110, 440, 490, 600, 12), '#cfe8c0', 9); p.ell(300, 520, 40, 40, '#a8d098', 6); txt(p, '€', 300, 524, 52, '#3a6a30', null); };
export const toothbrush = null;
