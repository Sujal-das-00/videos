# Matera
60-70 s story short (new strategy): the cave town that was emptied, abandoned, and saved.
Files: script.txt · voice.mp3 · story.js (shots) · world.js (3D sets) · props.js (prop cards) · audio.py · mix_raw.wav · captions.ass · overlay.png (SiMClaire watermark) · PLAN.md · youtube.md · out/thumbnail.png
Render + encode on any laptop (frames are pure functions of the frame number):  `node run.mjs matera`
Rebuild extras on the authoring machine: `npm run audio -- matera` (music 10 % of voice, SFX sparse), `python3 tools/captions.py videos/matera`, `python3 tools/watermark.py videos/matera`.
Re-encode without the logo: `node run.mjs matera --encode-only --no-overlay`.
