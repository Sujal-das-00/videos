# The Airport Queue vs the QR Code
Checklist
1. `script.txt` → narration · record `voice.mp3` (ElevenLabs, no music) and drop it in this folder.
2. `python3 tools/timing.py videos/airport-esim/voice.mp3 videos/airport-esim/script.txt --out videos/airport-esim/work` → phrase times.
3. `story.js`: set `TOTAL = round(seconds*30)`, write the shots (light, camera keys, actors, fx). `world.js`: build the set.
4. Look-check stills: `node tools/render.mjs airport-esim "0,60,120"` → `videos/airport-esim/frames/*.jpg`.
5. Sound: edit `audio.py`, then `npm run audio -- airport-esim` (writes `mix_raw.wav`).
6. Render + encode on any laptop: `node run.mjs airport-esim`.
7. Thumbnail: render frame 5000 (the `thumb` shot) and `python3 tools/thumb.py … `; metadata in `youtube.md`.
