// The 3D set for {{TITLE}}. build() runs once; return { update(state, frame) } for anything that animates.
// Helpers: add(geo, mat, x, y, z, parent) · tbox(w,h,d,tileMetres) (box with world-scaled UVs) · toon({color}) · texM(canvas) · P.* painted textures (engine/paint.js)
import * as P from '../../engine/paint.js';
export function build({ THREE, M, scene, add, tbox, toon, texM }) {
  const world = new THREE.Group(); scene.add(world);
  add(tbox(60, 0.1, 60, 4), texM(P.tiles(3), 1, 1), 0, -0.05, 0, world, { cast: false });                 // ground
  for (let i = 0; i < 6; i++) add(tbox(4 + (i % 3), 5 + i, 4, 8), [M.plaster, M.plaster2][i % 2], -14 + i * 5.5, (5 + i) / 2, -9, world);   // buildings
  return { update: (S, f) => {} };
}
