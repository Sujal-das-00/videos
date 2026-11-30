// Builds engine/cast/toon.js = toonbase.js + roman.js (the character library). Safe to call from several processes at once.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export function buildCast() {
  const d = path.join(ROOT, 'engine', 'cast'), out = path.join(d, 'toon.js');
  const src = fs.readFileSync(path.join(d, 'toonbase.js'), 'utf8') + fs.readFileSync(path.join(d, 'roman.js'), 'utf8');
  let cur = ''; try { cur = fs.readFileSync(out, 'utf8'); } catch {}
  if (cur !== src) { const tmp = out + '.' + process.pid + '.tmp'; fs.writeFileSync(tmp, src); fs.renameSync(tmp, out); }
  return out;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) console.log('built', buildCast());
