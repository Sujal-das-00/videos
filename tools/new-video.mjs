// node tools/new-video.mjs <slug> ["Title"]   -> creates videos/<slug> from videos/_template
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [slug, ...t] = process.argv.slice(2);
if (!slug || !/^[a-z0-9][a-z0-9-]*$/.test(slug)) { console.log('usage: npm run new -- <slug> ["Title"]      (slug: lowercase letters, digits, dashes)'); process.exit(2); }
const title = t.join(' ') || slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const src = path.join(ROOT, 'videos', '_template'), dst = path.join(ROOT, 'videos', slug);
if (fs.existsSync(dst)) { console.log(`videos/${slug} already exists`); process.exit(1); }
fs.mkdirSync(path.join(dst, 'out'), { recursive: true });
for (const n of fs.readdirSync(src)) fs.writeFileSync(path.join(dst, n), fs.readFileSync(path.join(src, n), 'utf8').replaceAll('{{SLUG}}', slug).replaceAll('{{TITLE}}', title));
console.log(`created videos/${slug}\nnext: read videos/${slug}/README.md  (voice.mp3 + script.txt -> story.js/world.js -> audio.py -> node run.mjs ${slug})`);
