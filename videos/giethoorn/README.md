# Giethoorn
**House look: read `STYLE.md` before building anything.** This template already uses it (light + grade, gliding camera, inserts, dissolves, edge-shaded characters, sunbeam, micro-animation); `videos/airport-esim` is the full example.

Checklist
1. `script.txt` → narration · record `voice.mp3` (ElevenLabs, no music) and drop it in this folder.
2. `python3 tools/timing.py videos/giethoorn/voice.mp3 videos/giethoorn/script.txt --out videos/giethoorn/work` → phrase times.
3. `story.js`: set `TOTAL = round(seconds*30)`, write the shots (light, camera keys, actors, fx). `world.js`: build the set.
4. Look-check stills: `node tools/render.mjs giethoorn "0,60,120"` → `videos/giethoorn/frames/*.jpg`.
5. Sound: edit `audio.py`, then `npm run audio -- giethoorn` (writes `mix_raw.wav`).
6. Render + encode on any laptop: `node run.mjs giethoorn`.
7. Thumbnail: render frame 5000 (the `thumb` shot) and `python3 tools/thumb.py … `; metadata in `youtube.md`.
