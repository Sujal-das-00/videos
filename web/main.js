import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), beamDark: texM(P.beam(3, [28, 36, 30]), 1, 2),
  rot: texM(P.rotten(4), 1, 1), rotB: texM(P.rotten(14), 1, 1),
  stone: texM(P.stone(4), 1, 1), stoneMoss: texM(P.mossy(P.stone(4), 5, 1.2), 1, 1),
  grass: texM(P.grass(6), 40, 40), dirt: texM(P.dirt(7), 6, 30), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), marbleTop: toon({ color: '#ece2cf' }),
  trunk: toon({ color: '#6a4a32' }), cypress: toon({ color: '#3f6b36' }), pine: toon({ color: '#5c8a3c' }), bush: toon({ color: '#6c9a42' }),
  hill: toon({ color: '#7aa64c' }), hillFar: toon({ color: '#86ad60' }), mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f6fa' }),
  iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  window: toon({ color: '#2b2430' }), red: toon({ color: '#b8282b' }),
};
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
M.banner = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P.banner()), alphaTest: 0.5, side: THREE.DoubleSide });
// helmet
const helmetIn = P.tex(P.helmetInside()); helmetIn.wrapS = helmetIn.wrapT = THREE.ClampToEdgeWrapping;
M.helmIn = new THREE.MeshToonMaterial({ gradientMap: grad, map: helmetIn, side: THREE.BackSide });
M.helmOut = toon({ color: '#8f8a7e' });

// ---------- ink / normal-depth contract ----------
const NOINK = 'noink'; // userData flag: never outlined (cards, fx, water handled specially)
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
/** box with world-scaled UVs per face (texel density 1 tile per `t` metres) */
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);


// ---------- world: a Tokyo street (x along the street, z across; ground at y = 0) ----------
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color() }, shal: { value: new THREE.Color() }, glint: { value: new THREE.Color() } }; // unused (kept for applyLight)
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
// clouds: painted billboards far away (no fog, no ink)
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 120 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }
const helmet = { visible: false };

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor(scale = 1) {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  waterU.deep.value.set(L.waterDeep); waterU.shal.value.set(L.waterShal); waterU.glint.value.set(L.glint);
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  // noren sways, lanterns swing, taxi door opens, lamps glow
  NOREN.forEach((n, k) => { const pa = n.geometry.attributes.position, base = n.userData.base; for (let i = 0; i < pa.count; i++) { const y = base[i * 3 + 1]; pa.setZ(i, Math.sin(f * 0.11 + k * 1.3 + y * 2) * 0.05 * (0.575 - y)); } pa.needsUpdate = true; });
  LANT.forEach((g, i) => { g.rotation.z = Math.sin(f * 0.06 + i * 2) * 0.05; });
  taxiDoor.rotation.y = (S.taxiDoor || 0) * 0.95;
  waterU.t.value = f / 30;
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.y < DECK + 0.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? DECK) + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
