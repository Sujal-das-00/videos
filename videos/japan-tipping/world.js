// The Tokyo street set for "Don't tip in Japan": x runs along the street, z across it, ground at y = 0.
// Called once by the engine. Returns { update(state, frame) } for the per-frame animation (noren sway, lanterns, taxi door).
import * as P from '../../engine/paint.js';
export function build({ THREE, T, M, scene, add, box, tbox, uvScale, toon, texM, grad, rx }) {
Object.assign(M, {
  asphalt: texM(P.asphalt(21), 1, 1), tiles: texM(P.tiles(22), 1, 1), slats: texM(P.slats(24, [30, 44, 40]), 1, 1), slatsPale: texM(P.slats(34, [32, 34, 50]), 1, 1),
  fac1: texM(P.facade(23, ['#e6d3b8', '#7a6460', '#ffd98a'], 4, 3), 1, 1), fac2: texM(P.facade(24, ['#bcd0e6', '#56627a', '#ffe7a0'], 4, 3), 1, 1),
  fac3: texM(P.facade(25, ['#f0c8b8', '#7a5a58', '#ffd98a'], 4, 3), 1, 1), fac4: texM(P.facade(26, ['#c6d8c2', '#58665a', '#ffe0a0'], 4, 3), 1, 1),
  fac5: texM(P.facade(27, ['#d9d2e8', '#5c5878', '#ffdc92'], 4, 3), 1, 1),
  white: toon({ color: '#f4f1e6' }), black: toon({ color: '#2a2630' }), red2: toon({ color: '#d83a2a' }), gold: toon({ color: '#e8b84a' }),
  noren: toon({ map: P.tex(P.noren(25)), side: THREE.DoubleSide }), glass: toon({ color: '#35507c' }), seat: toon({ color: '#7a2630' }),
  taxi: toon({ color: '#f2b72a' }), taxiDark: toon({ color: '#1f2230' }), tire: toon({ color: '#1c1b22' }), chrome: toon({ color: '#c9ced6' }),
  sakura: toon({ map: P.tex(P.sakura(29), 2, 2), color: '#ffffff' }), bark: toon({ color: '#5a3b2f' }), stoneL: toon({ color: '#a9a69a' }),
  pole: toon({ color: '#7d7f88' }), wire: toon({ color: '#1d1a24' }), concrete: toon({ color: '#b9b6ae' }), fuji: toon({ color: '#6f86b8' }), snow: toon({ color: '#f4f6fa' }),
  sky1: toon({ color: '#8fa6c8' }), sky2: toon({ color: '#7e92b8' }), planter: toon({ color: '#4d8a46' }), wood2: toon({ color: '#9a6a3c' }), cloth: toon({ color: '#e9e4d6' }),
});
M.lantern = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P.lanternPaper(26)), emissive: new THREE.Color('#ff5a2a'), emissiveIntensity: 0.55 });
M.glowWin = new THREE.MeshBasicMaterial({ color: '#ffd98a', side: THREE.DoubleSide });
M.glowHotel = new THREE.MeshBasicMaterial({ color: '#ffe9b0', side: THREE.DoubleSide });
M.lampBulb = new THREE.MeshBasicMaterial({ color: '#fff0b8' });
M.neonA = new THREE.MeshBasicMaterial({ map: P.tex(P.neon(27)), side: THREE.DoubleSide });
M.neonB = new THREE.MeshBasicMaterial({ map: P.tex(P.neon(28, '#ffd24f', '#ff6a4f')), side: THREE.DoubleSide });
M.vendR = toon({ map: P.tex(P.vending(28, '#d94a3c')) }); M.vendB = toon({ map: P.tex(P.vending(29, '#3c7fd9')) });
M.hotelSign = new THREE.MeshBasicMaterial({ map: P.tex(P.paperSign('HOTEL', '#1d2a4a', '#f4e6b0')), side: THREE.DoubleSide });
M.meterSign = new THREE.MeshBasicMaterial({ map: P.tex(P.paperSign('TAXI', '#ffe27a', '#241726')) });
const world = new THREE.Group(); scene.add(world);
const R_ = P.rng(7);
const grp = (x, y, z, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; world.add(g); return g; };
// ground: road + sidewalks + curbs
add(tbox(260, 0.1, 9, 4), M.asphalt, 30, -0.06, 0, world, { cast: false });
for (const s of [-1, 1]) {
  add(tbox(260, 0.1, 4.2, 2), M.tiles, 30, -0.04, s * 6.1, world, { cast: false });
  add(tbox(260, 0.16, 0.18, 2), M.concrete, 30, 0.02, s * 4.1, world, { cast: false });
  add(tbox(260, 0.1, 40, 4), M.tiles, 30, -0.07, s * 28, world, { cast: false });
}
for (let x = -28; x < 120; x += 9) add(tbox(3.2, 0.012, 0.16, 1), M.white, x, 0.0, 0, world, { cast: false }); // lane dashes
// crosswalk
for (let z = -3.7; z <= 3.7; z += 0.95) add(tbox(3.8, 0.012, 0.5, 1), M.white, -20, 0.0, z, world, { cast: false });
// buildings
const FAC = [M.fac1, M.fac2, M.fac3, M.fac4, M.fac5];
const bld = (x, z, w, h, d, i, rot = 0) => { const g = grp(x, 0, z, rot); add(tbox(w, h, d, 8), FAC[i % FAC.length], 0, h / 2, 0, g); add(tbox(w + 0.4, 0.3, d + 0.4, 2), M.concrete, 0, h + 0.1, 0, g); if (h > 8) add(tbox(w * 0.5, 1.6, d * 0.5, 2), M.concrete, 0, h + 1.0, 0, g); return g; };
{ let x = -40, i = 0; while (x < 110) { const w = 8 + R_() * 6, h = 11 + R_() * 14; if (x + w > -7.5 && x < 7.5) { x += w; continue; } if (x + w > 38 && x < 52) { x += w; continue; } if (x + w > 58 && x < 76) { x += w; continue; } bld(x + w / 2, 8 + 6, w, h, 12, i++); x += w + 0.4; } }
{ let x = -40, i = 2; while (x < 110) { const w = 8 + R_() * 6, h = 9 + R_() * 7; if (x + w > 12 && x < 46) { x += w + 0.4; continue; } bld(x + w / 2, -8 - 6, w, h, 12, i++); x += w + 0.4; } }
// signs on the south row (neon boxes hanging into the street)
[[-9, 6.5, M.neonA], [4, 8.5, M.neonB], [18, 7, M.neonA], [31, 6.2, M.neonB], [47, 8, M.neonA], [63, 6.5, M.neonB]].forEach(([x, y, m], i) => { const s = add(new THREE.PlaneGeometry(1.1, 2.6), m, x, y, -7.4, world, { cast: false }); s.rotation.y = 0; add(tbox(0.16, 0.16, 0.5, 1), M.black, x, y + 1.35, -7.7, world, { cast: false }); });
for (let x = 14; x <= 44; x += 2) add(tbox(0.12, 1.0, 0.12, 1), M.wood, x, 0.5, -8.2, world); add(tbox(31, 0.1, 0.1, 1), M.wood, 29, 1.0, -8.2, world); add(tbox(31, 0.1, 0.1, 1), M.wood, 29, 0.55, -8.2, world);
// vending machines
[[-13, M.vendR], [-2.5, M.vendB], [9, M.vendR], [52, M.vendB], [60, M.vendR]].forEach(([x, m]) => { const g = grp(x, 0, -7.1, 0); add(tbox(1.0, 1.9, 0.8, 1), m, 0, 0.95, 0, g); const gl = add(new THREE.PlaneGeometry(0.8, 1.5), M.lampBulb, 0, 1.05, 0.43, g, { cast: false }); gl.visible = false; });
// utility poles + wires
const POLES = []; for (let x = -26; x <= 110; x += 15) { POLES.push(x); const g = grp(x, 0, -4.7); add(new THREE.CylinderGeometry(0.16, 0.2, 9.2, 8), M.pole, 0, 4.6, 0, g); add(tbox(0.18, 0.18, 2.6, 1), M.pole, 0, 8.6, 0, g); add(tbox(0.18, 0.18, 2.2, 1), M.pole, 0, 7.7, 0, g); add(tbox(0.5, 0.7, 0.5, 1), M.pole, 0.3, 6.4, 0, g); }
for (const [y, z] of [[8.7, -5.7], [8.7, -3.7], [7.8, -5.5], [7.8, -3.9]]) add(tbox(150, 0.045, 0.045, 1), M.wire, 44, y, z, world, { cast: false });
// street lamps
const LAMPS = []; for (const x of [-40, -24, 12, 27, 38, 55, 78, 92]) { const g = grp(x, 0, 4.7); add(new THREE.CylinderGeometry(0.07, 0.09, 4.6, 8), M.pole, 0, 2.3, 0, g); add(tbox(0.9, 0.08, 0.08, 1), M.pole, -0.4, 4.6, 0, g); LAMPS.push(add(new THREE.SphereGeometry(0.28, 12, 8), M.lampBulb, -0.8, 4.45, 0, g, { cast: false })); }

// ---- the izakaya (x 0, north side): wood house, noren, lanterns, terrace table ----
const IZ = grp(0, 0, 8.2);
add(tbox(14, 4.6, 6, 3), M.slats, 0, 2.3, 3, IZ);
add(tbox(14.8, 0.35, 1.8, 2), M.black, 0, 4.7, -0.7, IZ);                                // eave
for (const s of [-1, 1]) { const rf = add(tbox(7.8, 0.3, 7.4, 2), M.roof, s * 3.4, 5.6, 2.6, IZ); rf.rotation.z = -s * 0.42; }
add(tbox(0.4, 0.5, 7.4, 2), M.black, 0, 6.5, 2.6, IZ);
add(tbox(3.2, 2.6, 0.12, 1), M.black, -1.6, 1.4, -0.04, IZ); add(new THREE.PlaneGeometry(2.9, 2.3), M.glowWin, -1.6, 1.4, -0.12, IZ, { cast: false });   // lit doorway
add(tbox(3.4, 1.5, 0.12, 1), M.black, 4.2, 2.0, -0.04, IZ); add(new THREE.PlaneGeometry(3.1, 1.2), M.glowWin, 4.2, 2.0, -0.12, IZ, { cast: false });   // lit window
const NOREN = []; for (let i = 0; i < 4; i++) { const n = add(new THREE.PlaneGeometry(0.7, 1.15, 1, 6), M.noren, -2.6 + i * 0.72, 2.35, -0.2, IZ, { cast: false }); NOREN.push(n); n.userData.base = n.geometry.attributes.position.array.slice(); }
add(tbox(3.3, 0.14, 0.14, 1), M.wood, -1.6, 2.98, -0.22, IZ);
const LANT = []; for (const x of [-4.4, 1.4, 6.2]) { const g = grp(x, 3.1, -0.9); IZ.add(g); g.position.set(x, 3.1, -0.9); add(new THREE.CylinderGeometry(0.01, 0.01, 0.5, 4), M.black, 0, 0.45, 0, g, { cast: false }); const l = add(new THREE.SphereGeometry(0.5, 14, 10), M.lantern, 0, -0.1, 0, g, { cast: false }); l.scale.set(0.8, 1.05, 0.8); add(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 10), M.black, 0, 0.42, 0, g, { cast: false }); add(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 10), M.black, 0, -0.62, 0, g, { cast: false }); LANT.push(g); }
// terrace table (world coordinates x 3.5, z 5.4)
const TABLE = grp(3.6, 0, 5.6);
add(tbox(1.5, 0.07, 0.95, 1), M.wood2, 0, 0.78, 0, TABLE); for (const [x, z] of [[-0.62, -0.38], [0.62, -0.38], [-0.62, 0.38], [0.62, 0.38]]) add(tbox(0.07, 0.78, 0.07, 1), M.wood, x, 0.39, z, TABLE);
const bowl = (x, z, col, r = 0.17) => { const b = add(new THREE.SphereGeometry(r, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), toon({ color: col }), x, 0.88, z, TABLE); b.scale.set(1, 0.9, 1); return b; };
const BOWLS = [bowl(-0.35, -0.12, '#f4f1e6'), bowl(0.1, 0.18, '#c0302c', 0.19), bowl(0.45, -0.18, '#2f6a9a', 0.15)];
for (const x of [-0.1, 0.2]) add(tbox(0.012, 0.012, 0.24, 1), M.black, x, 0.83, -0.25, TABLE, { cast: false });
add(new THREE.CylinderGeometry(0.09, 0.1, 0.17, 12), M.white, -0.6, 0.88, 0.2, TABLE);                                  // teapot-ish cup
for (const z of [-0.95, 0.95]) add(new THREE.CylinderGeometry(0.28, 0.28, 0.45, 14), M.wood, 0, 0.23, z, TABLE);
// ---- the taxi (x 26, parked at the north kerb, facing +x) ----
const TAXI = grp(32, 0, 2.5);
add(tbox(4.6, 0.7, 1.85, 2), M.taxi, 0, 0.62, 0, TAXI); add(tbox(2.0, 0.12, 1.65, 2), M.taxi, -0.1, 1.55, 0, TAXI);
for (const [x, z] of [[-1.0, -0.8], [-1.0, 0.8], [0.9, -0.8], [0.9, 0.8]]) add(tbox(0.05, 0.62, 0.05, 1), M.taxi, x, 1.2, z, TAXI);
add(tbox(0.9, 0.34, 1.6, 2), M.seat, -1.2, 0.95, 0, TAXI);
add(tbox(1.5, 0.12, 1.82, 2), M.taxi, 1.7, 0.99, 0, TAXI);                                                           // bonnet cowl

for (const [x, z] of [[-1.5, -0.88], [-1.5, 0.88], [1.5, -0.88], [1.5, 0.88]]) { const w = add(new THREE.CylinderGeometry(0.38, 0.38, 0.28, 16), M.tire, x, 0.38, z, TAXI); w.rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 12), M.chrome, x, 0.38, z, TAXI).rotation.x = Math.PI / 2; }
for (const z of [-0.6, 0.6]) add(new THREE.SphereGeometry(0.15, 10, 8), M.lampBulb, 2.32, 0.7, z, TAXI, { cast: false });
const roofLamp = add(tbox(0.7, 0.22, 0.28, 1), M.meterSign, -0.1, 1.74, 0, TAXI, { cast: false });
const taxiDoor = new THREE.Group(); taxiDoor.position.set(-0.4, 0, 0.93); TAXI.add(taxiDoor);
add(tbox(1.3, 0.9, 0.07, 1), M.taxi, -0.65, 0.78, 0, taxiDoor); add(tbox(1.2, 0.5, 0.05, 1), M.glass, -0.65, 1.45, 0, taxiDoor, { cast: false });
// ---- hotel (x 44, north side) ----
const HOT = grp(44.5, 0, 8.4);
add(tbox(14, 14, 10, 8), M.fac2, 0, 7, 5, HOT);
add(tbox(8, 3.4, 0.2, 1), M.glass, 0, 1.9, -0.06, HOT); add(new THREE.PlaneGeometry(7.4, 3.0), M.glowHotel, 0, 1.9, -0.18, HOT, { cast: false });
add(tbox(9, 0.3, 3.6, 2), M.black, 0, 3.8, -1.7, HOT); for (const s of [-1, 1]) add(tbox(0.25, 3.6, 0.25, 1), M.gold, s * 4.3, 1.8, -3.3, HOT);
add(new THREE.PlaneGeometry(4.2, 1.1), M.hotelSign, 0, 4.7, -0.2, HOT, { cast: false });
for (const s of [-1, 1]) add(tbox(1.2, 0.8, 1.2, 1), M.planter, s * 5.6, 0.4, -1.6, HOT);
// ---- shrine path + torii + sakura (x 66, north side) ----
const SH = grp(66, 0, 8);
add(tbox(5.2, 0.05, 40, 2), M.tiles, 0, 0.0, 22, SH, { cast: false });
const torii = grp(0, 0, 3.2); SH.add(torii); world.remove(torii); torii.position.set(0, 0, 3.2);
for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(0.32, 0.38, 6.4, 12), M.red2, s * 3.1, 3.2, 0, torii); add(tbox(0.9, 0.35, 0.9, 1), M.black, s * 3.1, 0.18, 0, torii); }
add(tbox(9.6, 0.55, 0.7, 2), M.black, 0, 6.7, 0, torii); add(tbox(10.4, 0.28, 0.9, 2), M.red2, 0, 7.1, 0, torii); add(tbox(7.4, 0.4, 0.5, 2), M.red2, 0, 5.5, 0, torii); add(tbox(0.5, 1.0, 0.4, 1), M.red2, 0, 6.1, 0, torii);
for (const s of [-1, 1]) for (const z of [8, 16]) { const g = grp(s * 3.6, 0, z); SH.add(g); world.remove(g); g.position.set(s * 3.6, 0, z); add(tbox(0.8, 0.3, 0.8, 1), M.stoneL, 0, 0.15, 0, g); add(tbox(0.4, 1.2, 0.4, 1), M.stoneL, 0, 0.9, 0, g); add(tbox(0.9, 0.7, 0.9, 1), M.stoneL, 0, 1.8, 0, g); add(tbox(1.2, 0.25, 1.2, 1), M.stoneL, 0, 2.3, 0, g); add(new THREE.PlaneGeometry(0.5, 0.4), M.glowWin, 0, 1.8, 0.46, g, { cast: false }); }
const sakuraTree = (x, z, s = 1) => { const g = grp(x, 0, z); g.scale.setScalar(s); const t = add(new THREE.CylinderGeometry(0.22, 0.38, 3.2, 8), M.bark, 0, 1.6, 0, g); t.rotation.z = 0.12; for (const [dx, dy, dz, r] of [[0, 4.2, 0, 2.2], [1.6, 3.6, 0.6, 1.6], [-1.6, 3.7, -0.4, 1.7], [0.4, 5.2, -0.6, 1.5], [-0.6, 3.3, 1.4, 1.5]]) add(new THREE.SphereGeometry(r, 14, 10), M.sakura, dx, dy, dz, g); return g; };
[[56, 15, 1.2], [60, 24, 1.1], [74, 14, 1.15], [78, 26, 1.0], [70, 33, 1.2], [63, 36, 1.0], [48, 24, 1.1]].forEach(([x, z, s]) => sakuraTree(x, z, s));
// far: skyline + Mt Fuji (fogged)
for (let i = 0; i < 46; i++) { const x = -220 + i * 14 + R_() * 6, h = 30 + R_() * 80, w = 14 + R_() * 14; add(tbox(w, h, 16, 10), i % 2 ? M.sky1 : M.sky2, x, h / 2, -260 - R_() * 140, world, { cast: false }); }
const fuji = new THREE.Group(); fuji.position.set(150, 0, -620); world.add(fuji);
add(new THREE.ConeGeometry(330, 260, 20), M.fuji, 0, 130, 0, fuji, { cast: false }); add(new THREE.ConeGeometry(104, 82, 20), M.snow, 0, 219, 0, fuji, { cast: false });
const update = (S, f) => {
  // noren sways, lanterns swing, taxi door opens, lamps glow
  NOREN.forEach((n, k) => { const pa = n.geometry.attributes.position, base = n.userData.base; for (let i = 0; i < pa.count; i++) { const y = base[i * 3 + 1]; pa.setZ(i, Math.sin(f * 0.11 + k * 1.3 + y * 2) * 0.05 * (0.575 - y)); } pa.needsUpdate = true; });
  LANT.forEach((g, i) => { g.rotation.z = Math.sin(f * 0.06 + i * 2) * 0.05; });
  taxiDoor.rotation.y = (S.taxiDoor || 0) * 0.95;
}

return { update };
}
