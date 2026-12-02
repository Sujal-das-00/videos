// Giethoorn — shared layout constants (pure; imported by world.js and story.js so the set and the staging agree).
// Canal runs along z; the main camera looks toward -z (screen-right = +x). Looking across the canal toward +x makes screen-right = +z.
export const WH = 3.2;                 // half width of the water (x in [-WH, WH])
export const QY = 0.5;                 // quay / path height above the water (y = 0)
export const PATH_X0 = 3.2, PATH_X1 = 5.8;   // brick path on each bank
export const HOUSE_FRONT = 7.4;        // house fronts at x = +-HOUSE_FRONT
export const DOCK_Z = -8.6;            // rental dock (right bank): hut, jetty, hero boat
export const HUT = { x: 5.9, z: DOCK_Z };
export const BRIDGES = [-22, -46, -70, -98];     // arched footbridges
export const BR_HW = 5.4, BR_PEAK = 2.35;        // half span (bank to bank) and deck height at the crown
export const bridgeY = (x) => { const u = Math.min(1, Math.abs(x) / BR_HW); return QY + (BR_PEAK - QY) * (1 - u * u); };   // deck surface height at lateral x
export const bridgeSlope = (x) => { const u = Math.min(1, Math.abs(x) / BR_HW); return -2 * (BR_PEAK - QY) * u / BR_HW * Math.sign(x); };
// houses: right bank z list skips the dock; left bank is staggered
export const HOUSES_R = Array.from({ length: 14 }, (_, i) => 10 - i * 9).filter((z) => Math.abs(z - DOCK_Z) > 3.5);
export const HOUSES_L = Array.from({ length: 14 }, (_, i) => 5.5 - i * 9);
// the boat: position/yaw along the canal; yaw 0 = bow toward -z
export const BOAT_LEN = 3.5, BOAT_BEAM = 1.5;
export const MOOR_X = 2.35;            // moored boats sit this far from the canal axis
