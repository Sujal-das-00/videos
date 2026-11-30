// "Iceland: the country with no mosquitoes" sets. Soft painted Lambert look (same family as sixty-dollar-hello). Locations sit far apart on x and are
// shown only when the shot asks for them (S.loc):
//   iceland x = 0    green valley, lake, marsh, mountains, white farmhouse + garden (lamp, fence, the wine-rope), midnight sun, aurora
//   ice     x = 200  Antarctica: snow plain, icebergs, the giant FREEZER (a fridge whose door swings)
//   stage   x = 400  plain studio floor for card gags, scientists, the egg, the jar
//   buffet  x = 600  an empty restaurant with a MOSQUITO BUFFET table
//   ocean   x = 800  open sea, one tiny island, a cargo ship
import * as P from '../../engine/paint.js';
export function build({ THREE, T, M, scene, add, tbox, toon, texM }) {
  const root = new THREE.Group(); scene.add(root);
  const R = P.rng(17);
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const col = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const bas = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const grp = (name, x) => { const g = new THREE.Group(); g.position.set(x, 0, 0); root.add(g); g.userData.name = name; return g; };
  const L = { iceland: grp('iceland', 0), ice: grp('ice', 200), stage: grp('stage', 400), buffet: grp('buffet', 600), ocean: grp('ocean', 800) };
  const put = (geo, mat, x, y, z, parent, o = {}) => add(geo, mat, x, y, z, parent, o);

  // ---------- helpers ----------
  const house = (parent, x, z, w, h, d, roof = '#c0392b', ry = 0) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
    put(tbox(w, h, d, 3), col('#f6f2ea'), 0, h / 2, 0, g);
    const rf = put(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.55, 4, 1), col(roof), 0, h + h * 0.27, 0, g); rf.rotation.y = Math.PI / 4; rf.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
    put(new THREE.PlaneGeometry(w * 0.18, h * 0.28), bas('#ffe9a0'), -w * 0.22, h * 0.55, d / 2 + 0.02, g, { cast: false });
    put(new THREE.PlaneGeometry(w * 0.18, h * 0.28), bas('#ffe9a0'), w * 0.22, h * 0.55, d / 2 + 0.02, g, { cast: false });
    put(tbox(w * 0.2, h * 0.5, 0.08, 1), col('#7a4a30'), 0, h * 0.25, d / 2 + 0.03, g, { cast: false });
    return g;
  };
  const mount = (parent, x, z, r, h, c = '#6f8296') => {
    put(new THREE.ConeGeometry(r, h, 7), col(c), x, h / 2, z, parent, { cast: false });
    put(new THREE.ConeGeometry(r * 0.42, h * 0.34, 7), col('#ffffff'), x, h * 0.83, z, parent, { cast: false });
  };

  // =========================== ICELAND (x = 0) ===========================
  const IC = L.iceland;
  put(tbox(500, 0.2, 500, 8), col('#86b865'), 0, -0.1, -100, IC, { cast: false });
  put(tbox(26, 0.04, 16, 2), col('#9fcb7c'), 6, 0.02, -2, IC, { cast: false });                             // the garden lawn
  put(tbox(44, 0.05, 28, 2), col('#4aa8d8'), -16, 0.04, -28, IC, { cast: false });                          // the lake
  put(tbox(46, 0.06, 1.2, 2), col('#c9e8f6'), -16, 0.07, -41.4, IC, { cast: false });                       // light shimmer on the far shore
  for (let i = 0; i < 7; i++) {                                                                              // marsh patches with reeds
    const mx = 16 + R() * 14, mz = -12 - i * 5.5;
    const m = put(new THREE.CylinderGeometry(3 + R() * 2, 3 + R() * 2, 0.05, 14), col('#7e8c4c'), mx, 0.04, mz, IC, { cast: false });
    for (let k = 0; k < 5; k++) put(new THREE.ConeGeometry(0.1, 1.1 + R() * 0.6, 4), col('#a6b25a'), mx + (R() - 0.5) * 4, 0.55, mz + (R() - 0.5) * 3, IC, { cast: false });
  }
  for (let i = 0; i < 7; i++) { const h = put(new THREE.SphereGeometry(1, 14, 8), col(['#79ac5a', '#8dbb68'][i % 2]), -48 + i * 17, 0, -58 - R() * 20, IC, { cast: false }); h.scale.set(14 + R() * 8, 4 + R() * 4, 10); }
  [[-70, -150, 22, 30], [-38, -170, 26, 38], [0, -190, 30, 44], [42, -165, 24, 34], [78, -150, 20, 28], [-100, -120, 18, 24], [105, -125, 20, 26]].forEach(([x, z, r, h], i) => mount(IC, x, z, r, h, ['#6f8296', '#7a8ea2', '#66798e'][i % 3]));
  house(IC, 10, -8, 7.5, 3.6, 5.0, '#c0392b');                                                               // the man's farmhouse (faces +z)
  house(IC, -30, -48, 4, 2.6, 3, '#2f6fa8'); house(IC, 28, -40, 4.5, 2.8, 3.2, '#c0392b', 0.3); house(IC, 44, -64, 4, 2.6, 3, '#4a7a4a', -0.2); house(IC, -52, -70, 5, 3, 3.4, '#c0392b', 0.2);
  for (let i = 0; i < 13; i++) { const x = -8 + i * 2.0; put(tbox(0.14, 1.1, 0.14, 1), col('#b88a58'), x, 0.55, -4.8, IC, { cast: false }); }       // garden fence
  put(tbox(25, 0.1, 0.08, 1), col('#c89a68'), 4, 0.9, -4.8, IC, { cast: false }); put(tbox(25, 0.1, 0.08, 1), col('#c89a68'), 4, 0.5, -4.8, IC, { cast: false });
  { const g = new THREE.Group(); g.position.set(-3.4, 0, -3); IC.add(g);                                                                              // garden lamp (moths gather here)
    put(new THREE.CylinderGeometry(0.06, 0.09, 3.6, 8), col('#2a2630'), 0, 1.8, 0, g); put(new THREE.SphereGeometry(0.3, 12, 8), bas('#fff1b8'), 0, 3.8, 0, g, { cast: false });
    put(new THREE.SphereGeometry(0.62, 12, 8), bas('#fff1b8', { transparent: true, opacity: 0.22 }), 0, 3.8, 0, g, { cast: false }); }
  const rope = new THREE.Group(); IC.add(rope);                                                                                                       // the wine-soaked rope (S.rope)
  for (const x of [-1.1, 1.1]) put(tbox(0.14, 2.6, 0.14, 1), col('#8a5a34'), x, 1.3, -1.3, rope);
  { const r = put(new THREE.CylinderGeometry(0.055, 0.055, 2.3, 8), col('#c9a46a'), 0, 2.35, -1.3, rope); r.rotation.z = Math.PI / 2;
    for (let i = 0; i < 5; i++) { const s = put(new THREE.CylinderGeometry(0.075, 0.075, 0.32, 8), col('#8e1f3a'), -0.84 + i * 0.42, 2.35, -1.3, rope, { cast: false }); s.rotation.z = Math.PI / 2; put(new THREE.ConeGeometry(0.05, 0.22, 6), col('#8e1f3a'), -0.84 + i * 0.42, 2.14, -1.3, rope, { cast: false }).rotation.x = Math.PI; } }
  const sun = put(new THREE.SphereGeometry(7, 20, 14), bas('#ffb25a'), -26, 9, -170, IC, { cast: false });                                             // midnight sun (S.sun)
  const aur = new THREE.Group(); IC.add(aur);                                                                                                         // aurora (night)
  { const [c, g] = cv(64, 256); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(120,255,190,0)'); gr.addColorStop(0.45, 'rgba(110,255,170,.85)'); gr.addColorStop(0.75, 'rgba(70,200,170,.35)'); gr.addColorStop(1, 'rgba(70,200,170,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
    const t = P.tex(c); for (let i = 0; i < 5; i++) { const m = put(new THREE.PlaneGeometry(40, 70), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.8 }), -90 + i * 46, 52, -195 + (i % 2) * 8, aur, { cast: false }); m.rotation.z = (R() - 0.5) * 0.3; } }

  // =========================== ANTARCTICA (x = 200) ===========================
  const AN = L.ice;
  put(tbox(500, 0.2, 500, 8), col('#f1f6fb'), 0, -0.1, -100, AN, { cast: false });
  for (let i = 0; i < 12; i++) { const h = put(new THREE.SphereGeometry(1, 14, 8), col(['#ffffff', '#e4eff8'][i % 2]), -70 + i * 13, 0, -40 - R() * 50, AN, { cast: false }); h.scale.set(12 + R() * 8, 3 + R() * 4, 9); }
  for (let i = 0; i < 9; i++) { const b = put(new THREE.IcosahedronGeometry(1, 0), col(['#cfe8f6', '#b9dcf0', '#e2f3fb'][i % 3]), -50 + i * 13, 4 + R() * 4, -68 - R() * 30, AN, { cast: false }); b.scale.set(5 + R() * 5, 6 + R() * 7, 5 + R() * 4); b.rotation.set(R(), R() * 6, R()); }
  const FR = new THREE.Group(); FR.position.set(0, 0, -3.4); AN.add(FR);                                                                                  // the giant freezer
  { const body = col('#eef3f6'), inner = col('#cfeeff');
    put(tbox(2.9, 4.6, 0.2, 1), body, 0, 2.3, -1.2, FR); put(tbox(0.22, 4.6, 2.6, 1), body, -1.4, 2.3, 0, FR); put(tbox(0.22, 4.6, 2.6, 1), body, 1.4, 2.3, 0, FR);
    put(tbox(3.1, 0.22, 2.8, 1), body, 0, 4.6, 0, FR); put(tbox(2.9, 0.22, 2.6, 1), body, 0, 0.12, 0, FR);
    put(new THREE.PlaneGeometry(2.55, 4.3), bas('#d6f1ff'), 0, 2.3, -1.08, FR, { cast: false });
    for (const y of [1.5, 2.9]) put(tbox(2.55, 0.08, 2.2, 1), inner, 0, y, 0, FR, { cast: false });
    for (let i = 0; i < 8; i++) put(new THREE.ConeGeometry(0.1, 0.5, 5), col('#bfe6fb'), -1.0 + i * 0.3, 4.3, -0.9 + (i % 3) * 0.5, FR, { cast: false }).rotation.x = Math.PI; }
  const door = new THREE.Group(); door.position.set(-1.4, 0, 1.3); FR.add(door);
  put(tbox(2.9, 4.6, 0.2, 1), col('#eef3f6'), 1.45, 2.3, 0, door); put(tbox(0.12, 1.4, 0.22, 1), col('#9aa8b4'), 2.55, 2.6, 0.18, door);
  put(new THREE.PlaneGeometry(2.2, 0.9), new THREE.MeshBasicMaterial({ map: P.tex(P.paperSign('FREEZER', '#dff3ff', '#1c5e8a')), side: THREE.DoubleSide }), 1.45, 3.7, 0.12, door, { cast: false });

  // =========================== STAGE (x = 400) ===========================
  const SG = L.stage;
  put(tbox(80, 0.2, 80, 2), col('#efe6d2'), 0, -0.1, -10, SG, { cast: false });
  put(tbox(80, 30, 0.4, 4), col('#dcebf0'), 0, 15, -9, SG, { cast: false });
  for (const x of [-9, 9]) put(tbox(2.6, 5, 0.3, 1), col('#cfe1e8'), x, 2.5, -8.8, SG, { cast: false });

  // =========================== BUFFET (x = 600) ===========================
  const BF = L.buffet;
  put(tbox(60, 0.2, 60, 2), lamPlanks(), 0, -0.1, -10, BF, { cast: false });
  function lamPlanks() { return col('#b8895a'); }
  put(tbox(60, 20, 0.4, 4), col('#f2dcc2'), 0, 10, -13, BF, { cast: false });
  put(tbox(8.4, 0.18, 2.4, 1), col('#ffffff'), 0, 1.1, -5.0, BF); put(tbox(8.2, 1.05, 2.2, 1), col('#f4efe4'), 0, 0.52, -5.0, BF);
  put(new THREE.PlaneGeometry(4.4, 1.05), new THREE.MeshBasicMaterial({ map: P.tex(P.paperSign('MOSQUITO BUFFET', '#ffffff', '#c0392b')), side: THREE.DoubleSide }), 0, 4.6, -12.7, BF, { cast: false });
  for (const [x, c] of [[-3.0, '#d8dde4'], [-1.0, '#d8dde4'], [1.0, '#d8dde4'], [3.0, '#d8dde4']]) {
    put(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 20), col('#ffffff'), x, 1.22, -5.0, BF, { cast: false });
    put(new THREE.SphereGeometry(0.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), col(c), x, 1.24, -5.0, BF); put(new THREE.SphereGeometry(0.08, 8, 6), col('#aab2bc'), x, 1.76, -5.0, BF, { cast: false });
  }
  for (const x of [-3.2, -1.1, 1.1, 3.2]) { put(tbox(1.0, 0.12, 1.0, 1), col('#a8442f'), x, 0.8, -1.9, BF); put(tbox(1.0, 1.0, 0.1, 1), col('#a8442f'), x, 1.35, -2.4, BF); for (const [dx, dz] of [[-.4, -.4], [.4, -.4], [-.4, .4], [.4, .4]]) put(tbox(0.08, 0.8, 0.08, 1), col('#6a3a24'), x + dx, 0.4, -1.9 + dz, BF, { cast: false }); }
  for (const x of [-4.4, 0, 4.4]) { put(new THREE.CylinderGeometry(0.03, 0.03, 4, 6), col('#2a2630'), x, 7.5, -8, BF, { cast: false }); put(new THREE.SphereGeometry(0.5, 12, 8), bas('#ffe9a8'), x, 5.4, -8, BF, { cast: false }); }

  // =========================== OCEAN (x = 800) ===========================
  const OC = L.ocean;
  put(tbox(1400, 0.2, 1400, 8), col('#3a9ad6'), 0, -0.1, -200, OC, { cast: false });
  put(new THREE.CylinderGeometry(7, 7.6, 0.6, 28), col('#ecd9a4'), 0, 0.12, 0, OC, { cast: false });
  { const m = put(new THREE.SphereGeometry(1, 16, 10), col('#72ad4e'), -0.6, 0.1, -4.6, OC, { cast: false }); m.scale.set(3.4, 1.2, 2.4); }
  house(OC, -1.8, -4.4, 1.5, 1.1, 1.2, '#c0392b', 0.3); house(OC, 0.9, -4.0, 1.4, 1.0, 1.1, '#2f6fa8', -0.2); house(OC, -0.4, -5.4, 1.3, 1.0, 1.0, '#c0392b', 0.1);
  { const g = new THREE.Group(); g.position.set(3.4, 0, -3.2); OC.add(g); put(new THREE.CylinderGeometry(0.1, 0.14, 1.4, 6), col('#6a4a32'), 0, 0.7, 0, g); put(new THREE.SphereGeometry(0.7, 10, 8), col('#4f8a3c'), 0, 1.7, 0, g); }
  const ship = new THREE.Group(); OC.add(ship);
  { put(tbox(17, 2.2, 4.8, 3), col('#2f3f58'), 0, 1.1, 0, ship); put(tbox(17.2, 0.7, 4.9, 1), col('#c0392b'), 0, 0.35, 0, ship, { cast: false });
    put(tbox(4, 3.4, 4.2, 1), col('#f4f1ea'), -6.2, 3.9, 0, ship); put(new THREE.CylinderGeometry(0.6, 0.7, 2, 10), col('#d94a3c'), -6.2, 6.4, 0, ship);
    const CC = ['#d94a3c', '#2f86d6', '#f2b13a', '#4aa86a', '#8a5ab0']; let k = 0;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) put(tbox(3.1, 1.7, 3.6, 1), col(CC[k++ % 5]), -1.4 + i * 3.4, 3.05 + j * 1.75, 0, ship); }
  ship.visible = false;

  const update = (S, f) => {
    const loc = S.loc || 'iceland';
    for (const k of Object.keys(L)) L[k].visible = loc === k;
    FR.visible = !!S.fridgeOn; sun.visible = !!S.sun; rope.visible = !!S.rope; aur.visible = !!S.aurora;
    door.rotation.y = -(S.fridge || 0);
    const sp = S.ship; ship.visible = !!sp && loc === 'ocean'; if (sp) { ship.position.set(sp.x, 0.1 + 0.08 * Math.sin(f * 0.07), sp.z); ship.rotation.set(0, sp.yaw || 0, 0.02 * Math.sin(f * 0.06)); }
  };
  return { update };
}
