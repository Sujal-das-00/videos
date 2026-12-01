# A Hundred Dollars, A Millionaire
Checklist
1. `script.txt` → narration · record `voice.mp3` (ElevenLabs, no music) and drop it in this folder.
2. `python3 tools/timing.py videos/millionaire-100/voice.mp3 videos/millionaire-100/script.txt --out videos/millionaire-100/work` → phrase times.
3. `story.js`: set `TOTAL = round(seconds*30)`, write the shots (light, camera keys, actors, fx). `world.js`: build the set.
4. Look-check stills: `node tools/render.mjs millionaire-100 "0,60,120"` → `videos/millionaire-100/frames/*.jpg`.
5. Sound: edit `audio.py`, then `npm run audio -- millionaire-100` (writes `mix_raw.wav`).
6. Render + encode on any laptop: `node run.mjs millionaire-100`.
7. Thumbnail: render frame 5000 (the `thumb` shot) and `python3 tools/thumb.py … `; metadata in `youtube.md`.
