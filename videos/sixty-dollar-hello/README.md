# The Sixty Dollar Hello
Checklist
1. `script.txt` → narration · record `voice.mp3` (ElevenLabs, no music) and drop it in this folder.
2. `python3 tools/timing.py videos/sixty-dollar-hello/voice.mp3 videos/sixty-dollar-hello/script.txt --out videos/sixty-dollar-hello/work` → phrase times.
3. `story.js`: set `TOTAL = round(seconds*30)`, write the shots (light, camera keys, actors, fx). `world.js`: build the set.
4. Look-check stills: `node tools/render.mjs sixty-dollar-hello "0,60,120"` → `videos/sixty-dollar-hello/frames/*.jpg`.
5. Sound: edit `audio.py`, then `npm run audio -- sixty-dollar-hello` (writes `mix_raw.wav`).
6. Render + encode on any laptop: `node run.mjs sixty-dollar-hello`.
7. Thumbnail: render frame 5000 (the `thumb` shot) and `python3 tools/thumb.py … `; metadata in `youtube.md`.
