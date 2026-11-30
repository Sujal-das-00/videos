# Blue Grotto
Checklist
1. `script.txt` → narration · record `voice.mp3` (ElevenLabs, no music) and drop it in this folder.
2. `python3 tools/timing.py videos/blue-grotto/voice.mp3 videos/blue-grotto/script.txt --out videos/blue-grotto/work` → phrase times.
3. `story.js`: set `TOTAL = round(seconds*30)`, write the shots (light, camera keys, actors, fx). `world.js`: build the set.
4. Look-check stills: `node tools/render.mjs blue-grotto "0,60,120"` → `videos/blue-grotto/frames/*.jpg`.
5. Sound: edit `audio.py`, then `npm run audio -- blue-grotto` (writes `mix_raw.wav`).
6. Render + encode on any laptop: `node run.mjs blue-grotto`.
7. Thumbnail: render frame 5000 (the `thumb` shot) and `python3 tools/thumb.py … `; metadata in `youtube.md`.
