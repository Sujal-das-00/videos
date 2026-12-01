# The Coffee You Never Drink
Checklist
1. `script.txt` → narration · record `voice.mp3` (ElevenLabs, no music) and drop it in this folder.
2. `python3 tools/timing.py videos/naples-suspended-coffee/voice.mp3 videos/naples-suspended-coffee/script.txt --out videos/naples-suspended-coffee/work` → phrase times.
3. `story.js`: set `TOTAL = round(seconds*30)`, write the shots (light, camera keys, actors, fx). `world.js`: build the set.
4. Look-check stills: `node tools/render.mjs naples-suspended-coffee "0,60,120"` → `videos/naples-suspended-coffee/frames/*.jpg`.
5. Sound: edit `audio.py`, then `npm run audio -- naples-suspended-coffee` (writes `mix_raw.wav`).
6. Render + encode on any laptop: `node run.mjs naples-suspended-coffee`.
7. Thumbnail: render frame 5000 (the `thumb` shot) and `python3 tools/thumb.py … `; metadata in `youtube.md`.
