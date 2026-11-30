"""Sound for SiM Claire promo: music + SFX stems (the voice is never touched). Run:  npm run audio -- simclaire-promo
Edit SECTIONS (music moods against time) and the SFX cues; the shared instruments/effects live in /audio."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "audio"))
from kit import Score, Foley, render_stems          # shared sound engine

DURATION = 300 / 30                                  # seconds = TOTAL / 30
score = Score(bpm=108, key="D", scale="major_pent", seed=1)
# (start_s, end_s, mood)   moods: drive | groove | light | warm | build | drone | silent
SECTIONS = [(0.0, DURATION - 4.0, "groove"), (DURATION - 4.0, DURATION, "drone")]
score.sections(SECTIONS)
fx = Foley(seed=2)
F = lambda frame: frame / 30
fx.whoosh(F(10), 0.6)
render_stems(os.path.dirname(os.path.abspath(__file__)), DURATION, score, fx)
