// Preloads the Simclaire icon so card/world code can draw it synchronously. Imported by story.js and world.js (top-level await).
import { ICON, TEAL } from './brand-data.js';
export { TEAL };
export const iconImg = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = ICON; });
/** a canvas copy of the icon (for textures) */
export const iconCanvas = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); if (iconImg) g.drawImage(iconImg, 0, 0, 512, 512); else { g.fillStyle = TEAL; g.fillRect(0, 0, 512, 512); } return c; })();
