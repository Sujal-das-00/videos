// The 3D set for {{TITLE}} — HOUSE LOOK (read STYLE.md §4; full example: videos/airport-esim/world.js).
// Starter room: checker floor, colour-blocked walls with trims, calm ceiling + pendant lamps, a window opening onto a layered scene in haze,
// a skylight sunbeam (floor pool + shaft + dust) that follows the real sun direction, and micro-animation (swaying sign, ticking clock, dust).
// Replace the dressing with your place, keep the recipe. Helpers: add(geo, mat, x, y, z, parent, {cast}) · tbox(w,h,d,tileMetres) · P.* (engine/paint.js)
import * as P from '../../engine/paint.js';
export function build({ THREE, scene, add, tbox }) {
  const root = new THREE.Group(); scene.add(root);
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const lam = (map, o = {}) => new THREE.MeshLambertMaterial({ map, ...o });
  const col = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const bas = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const glow = (c, k = 3) => { const m = bas(c); m.color.multiplyScalar(k); return m; };          // HDR emissive (lamps, skylights)
  const grp = (x) => { const g = new THREE.Group(); g.position.set(x, 0, 0); root.add(g); return g; };
  const L = { room: grp(0) };                                                                       // one group per place, offset on x (story.js LOCX)
  const put = (geo, mat, x, y, z, parent, o = {}) => add(geo, mat, x, y, z, parent, o);
  const cyl = (r0, r1, h, seg = 14) => new THREE.CylinderGeometry(r0, r1, h, seg);
  const R = P.rng(91);
  const sign = (txt, bg, fg, w = 512, h = 160) => { const [c, g] = cv(w, h); g.fillStyle = '#1d2b3a'; g.fillRect(0, 0, w, h); g.fillStyle = bg; g.fillRect(10, 10, w - 20, h - 20); g.fillStyle = fg; g.font = `900 ${Math.floor(h * 0.46)}px Arial Black, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4, w - 40); return c; };
  const wallTex = (h, s, l) => { const [c, g] = cv(512, 512); g.fillStyle = `hsl(${h},${s}%,${l}%)`; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${.03 + R() * .04})`; g.beginPath(); g.ellipse(R() * 512, R() * 512, 6 + R() * 30, 4 + R() * 18, R() * 3, 0, 7); g.fill(); } return c; };
  const checker = (a = '#0f4c58', b = '#dcc79c') => { const [c, g] = cv(512, 512); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 256, j * 256, 256, 256); }
    for (let i = 0; i < 260; i++) { const x = R() * 512, y = R() * 512; if (((x / 256) | 0) + ((y / 256) | 0) & 1) continue; g.fillStyle = ['#d94a3c', '#f2c230', '#3a8ad9', '#2f8f88', '#9a5aa8'][(R() * 5) | 0]; g.globalAlpha = 0.75; g.fillRect(x, y, 3 + R() * 3, 2 + R() * 3); g.globalAlpha = 1; }
    g.strokeStyle = 'rgba(15,40,50,.28)'; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512); g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke(); return c; };
  const boards = () => { const [c, g] = cv(512, 512); g.fillStyle = '#c9a888'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#c4a283' : '#cead8e'; g.fillRect(i * 64, 0, 62, 512); g.fillStyle = 'rgba(90,60,40,.22)'; g.fillRect(i * 64 + 62, 0, 2, 512); } return c; };
  const ND = (m) => { m.userData.ndSkip = true; return m; };                                       // additive / glow pieces: skipped by the ink + depth pass
  const SUN = { az: -60, el: 34 };                                                                   // MUST match the light preset in story.js
  const sd = [Math.cos(SUN.el * Math.PI / 180) * Math.cos(SUN.az * Math.PI / 180), Math.sin(SUN.el * Math.PI / 180), Math.cos(SUN.el * Math.PI / 180) * Math.sin(SUN.az * Math.PI / 180)];
  const toFloor = (x, y, z) => { const s = y / sd[1]; return [x - sd[0] * s, 0.014, z - sd[2] * s]; };   // a light ray from (x,y,z) down to the floor
  const addMat = (c, o = 1) => ND(new THREE.MeshBasicMaterial({ color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: o, side: THREE.DoubleSide }));
  const quad = (pts, mat, parent, order = 1) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = new THREE.Mesh(g, mat); m.userData.ndSkip = true; m.renderOrder = order; m.frustumCulled = false; parent.add(m); return m; };

  // =========================== ROOM (x = 0) — the cast stands near z = -2.4; camera looks toward -z ===========================
  const A = L.room, W = 14, D = 18, BZ = -12;                                                       // width, depth, back wall z
  put(tbox(W, 0.1, 30, 3), lam(P.tex(checker(), 1.25, 1.25)), 0, -0.05, -3, A, { cast: false });    // bold floor in perspective
  const wall = (w, h, d, y, x, z, tex) => put(tbox(w, h, d, 4), lam(P.tex(tex, 3, 1)), x, y, z, A, { cast: false });   // walls never cast shadows (the sun gets in)
  const teal = wallTex(176, 50, 46), warm = wallTex(36, 60, 82);
  // back wall in pieces around a window opening (x -4.5..0.5, y 1.2..4.4)
  wall(W, 1.2, 0.3, 0.6, 0, BZ, teal); wall(2.5, 1.8, 0.3, 2.1, -5.75, BZ, teal); wall(6.5, 1.8, 0.3, 2.1, 3.75, BZ, teal);
  wall(2.5, 3, 0.3, 4.5, -5.75, BZ, warm); wall(6.5, 3, 0.3, 4.5, 3.75, BZ, warm); wall(5, 1.6, 0.3, 5.2, -2, BZ, warm);
  for (const x of [-W / 2, W / 2]) { wall(0.3, 3, 30, 1.5, x, -3, teal); wall(0.3, 3, 30, 4.5, x, -3, warm); }
  put(tbox(W, 0.3, 30, 4), lam(P.tex(boards(), 4, 10)), 0, 6, -3, A, { cast: false });              // calm ceiling
  // trims the ink can follow: orange band, cream rail, skirting, pilasters, window frame
  for (const x of [-W / 2, W / 2]) { put(tbox(0.34, 0.4, 30, 2), col('#e2a62a'), x, 3.05, -3, A, { cast: false }); put(tbox(0.2, 0.28, 30, 2), col('#1f6a64'), x * 0.985, 0.14, -3, A, { cast: false }); }
  put(tbox(2.5, 0.4, 0.34, 1), col('#e2a62a'), -5.75, 3.05, BZ + 0.15, A, { cast: false }); put(tbox(6.5, 0.4, 0.34, 1), col('#e2a62a'), 3.75, 3.05, BZ + 0.15, A, { cast: false });
  for (let i = 0; i < 4; i++) for (const sx of [-1, 1]) { const z = 2 - i * 4.5; put(tbox(0.45, 6, 0.45, 2), col('#f2e6cc'), sx * (W / 2 - 0.25), 3, z, A, { cast: false }); put(tbox(0.6, 0.5, 0.6, 1), col('#1f6a64'), sx * (W / 2 - 0.27), 0.25, z, A, { cast: false }); }
  for (let i = -1; i <= 1; i++) put(tbox(0.1, 3.2, 0.12, 1), col('#e8e0d0'), -2 + i * 1.7, 2.8, BZ + 0.2, A, { cast: false });
  for (const y of [1.15, 4.45]) put(tbox(5.3, 0.16, 0.2, 1), col('#1f6a64'), -2, y, BZ + 0.2, A, { cast: false });
  // round pendant lamps + a framed poster + props (dress 6-12 story props for the real place)
  for (const z of [0, -6]) for (const x of [-3.5, 3.5]) { put(cyl(0.012, 0.012, 1.0, 5), col('#3a3358'), x, 5.3, z, A, { cast: false }); put(new THREE.SphereGeometry(0.35, 14, 10), glow('#fff1cc', 1.6), x, 4.7, z, A, { cast: false }); }
  put(tbox(1.4, 1.8, 0.1, 1), col('#fff4e0'), 3.6, 4.4, BZ + 0.2, A, { cast: false }); put(new THREE.PlaneGeometry(1.2, 1.6), bas('#d94a3c'), 3.6, 4.4, BZ + 0.27, A, { cast: false });
  put(cyl(0.6, 0.45, 0.8, 12), col('#a8502a'), 5.6, 0.4, -6, A); put(new THREE.SphereGeometry(0.7, 12, 10), col('#4a9a4a'), 5.6, 1.35, -6, A);
  put(tbox(2.4, 0.9, 0.9, 2), col('#e8932a'), 3.2, 0.45, -5.6, A); put(tbox(2.6, 0.1, 1.1, 2), col('#fff4e0'), 3.2, 0.95, -5.6, A);
  // a hanging sign (sways) and a wall clock (hands turn) = micro-animation
  const hang = new THREE.Group(); hang.position.set(-3.2, 5.9, -4); A.add(hang); put(tbox(0.04, 0.8, 0.04, 1), col('#3a3358'), 0, -0.4, 0, hang, { cast: false });
  put(new THREE.PlaneGeometry(2.0, 0.62), new THREE.MeshBasicMaterial({ map: P.tex(sign('WELCOME', '#2f8f88', '#ffffff'), 1, 1), side: THREE.DoubleSide }), 0, -1.1, 0, hang, { cast: false });
  const ck = cv(256, 256), ckTex = new THREE.CanvasTexture(ck[0]); ckTex.colorSpace = THREE.SRGBColorSpace;
  const drawClock = (f) => { const g = ck[1], m = (f / 600) * 360, h = m / 12 + 100; g.clearRect(0, 0, 256, 256); g.fillStyle = '#2a2a3a'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.fillStyle = '#fff8ea'; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.fill();
    g.strokeStyle = '#2a2a3a'; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = i % 3 ? 4 : 8; g.beginPath(); g.moveTo(128 + Math.sin(a) * 88, 128 - Math.cos(a) * 88); g.lineTo(128 + Math.sin(a) * 102, 128 - Math.cos(a) * 102); g.stroke(); }
    const hand = (deg, len, w) => { const a = deg * Math.PI / 180; g.lineWidth = w; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * len, 128 - Math.cos(a) * len); g.stroke(); }; hand(h, 56, 10); hand(m, 84, 7); g.fillStyle = '#d94a3c'; g.beginPath(); g.arc(128, 128, 9, 0, 7); g.fill(); ckTex.needsUpdate = true; };
  drawClock(0); put(new THREE.CircleGeometry(0.5, 28), new THREE.MeshBasicMaterial({ map: ckTex, transparent: true }), 1.6, 4.6, BZ + 0.18, A, { cast: false });
  // outside the window: layered scene in the haze (near ground, mid buildings, far hills) — fog in story.js fades it
  put(tbox(160, 0.1, 160, 8), col('#9aa8a0'), 0, -0.06, BZ - 80.2, A, { cast: false });
  for (let i = 0; i < 6; i++) { const h = 8 + (i * 5) % 9; put(tbox(7, h, 6, 4), col(['#f0cf7a', '#e9a46a', '#9fc99a', '#d9806a', '#c9d0a0', '#e2b8a0'][i]), -22 + i * 9, h / 2, BZ - 40 - (i % 3) * 8, A, { cast: false }); }
  for (const [x, r, c] of [[-50, 60, '#8fb0c4'], [10, 80, '#9bb8cc'], [80, 66, '#a3bfd0']]) put(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), col(c), x, -4, BZ - 200, A, { cast: false });
  // skylight sunbeam: bright opening in the ceiling, its pool on the floor (projected along the sun), faint shaft walls; aim the pool at the cast (about 0, -2.8)
  const sky = [[4.3, -10.3, 3.0, 2.4]];                                                             // x, z, width, depth (move it to move the pool: pool = skylight - sun ray * 12 m)
  sky.forEach(([x, z, w, d]) => { const y = 5.83, c = [[x - w / 2, y, z - d / 2], [x + w / 2, y, z - d / 2], [x + w / 2, y, z + d / 2], [x - w / 2, y, z + d / 2]];
    quad(c, ND(new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 3.0, 2.5), side: THREE.DoubleSide })), A, 0);
    const fl = c.map(([a, b, cc]) => toFloor(a, b, cc)); quad(fl, addMat('#ffcf8a', 0.5), A, 1);
    for (let e = 0; e < 4; e++) quad([c[e], c[(e + 1) % 4], fl[(e + 1) % 4], fl[e]], addMat('#ffd9a0', 0.05), A, 0); });
  // dust drifting in the beam (one merged mesh of soft round sprites)
  const NM = 60, mg = new THREE.BufferGeometry(), mp = new Float32Array(NM * 12), seeds = Array.from({ length: NM }, () => [R(), R(), R(), R()]);
  mg.setAttribute('position', new THREE.BufferAttribute(mp, 3)); mg.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: NM }, () => [0, 0, 1, 0, 1, 1, 0, 1]).flat(), 2));
  mg.setIndex(Array.from({ length: NM }, (_, i) => [i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3]).flat());
  const dot = (() => { const [c, g] = cv(32, 32); const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  const moteMat = addMat('#fff0c8', 0.55); moteMat.map = dot; const motes = new THREE.Mesh(mg, moteMat); motes.userData.ndSkip = true; motes.renderOrder = 1; motes.frustumCulled = false; A.add(motes);
  const moveMotes = (f) => { const [sx0, sz0] = sky[0]; for (let i = 0; i < NM; i++) { const [t, b, c, d] = seeds[i], sx = sx0 + (b - 0.5) * 2.6, sz = sz0 + (c - 0.5) * 2.0, p = toFloor(sx, 5.83, sz);
      const x = sx + (p[0] - sx) * t + 0.15 * Math.sin(f * 0.02 + d * 20), z = sz + (p[2] - sz) * t + 0.12 * Math.cos(f * 0.017 + d * 13), y = 5.8 * (1 - t) + 0.2 * Math.sin(f * 0.03 + d * 9), r = 0.012 + 0.012 * d, o = i * 12;
      mp.set([x - r, y - r, z, x + r, y - r, z, x + r, y + r, z, x - r, y + r, z], o); } mg.attributes.position.needsUpdate = true; };

  return { update: (S, f = 0) => { for (const [k, g] of Object.entries(L)) g.visible = k === (S.loc || 'room');
    hang.rotation.z = 0.035 * Math.sin(f * 0.045); hang.rotation.x = 0.02 * Math.sin(f * 0.037);
    if (f % 15 === 0 || f < 2) drawClock(f);
    moveMotes(f); } };
}
