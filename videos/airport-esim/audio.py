"""Sound for "The Airport Queue vs the QR Code" (55.80 s): bright, drum-free airport bed -> lighter during the "weirder" montage -> warm for the explanation -> loop ending.
Run:  npm run audio -- airport-esim   (stems -> mix_raw.wav, levels locked to the voice; calm and sparse, see video.json musicDb / sfxDb)"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "audio"))
from kit import Score, Foley, render_stems

DURATION = 1674 / 30
F = lambda frame: frame / 30
score = Score(bpm=104, key="G", scale="major_pent", seed=5, drums=False, fade_in=3.0)
score.sections([
    (0.00, 17.70, "warm"),       # arrivals hall: friendly pad + plucks
    (17.70, 33.60, "light"),     # "But it gets weirder": the taxi / hotel / pin montage
    (33.60, 49.70, "warm"),      # "You see..." the eSIM explanation
    (49.70, DURATION, "warm"),   # loop ending
])
fx = Foley(seed=17)
fx.air(F(0), 17.0, 0.05, "street")                                                         # airport hall murmur under the first act
fx.steps(F(8), 3.0, 0.5, 0.15); fx.sparkle(F(110), 0.14, 4, 0.8, 2400)                       # he strides past the queue, the QR glints
fx.pop(F(215), 520, 0.18); fx.pop(F(410), 600, 0.18)                                         # the woman's "!" and "?" pop up
fx.pop(F(470), 700, 0.2); fx.sparkle(F(478), 0.14, 4, 0.8, 2400)                             # the chip pops out of his phone: "already inside"
fx.whoosh(F(531), 0.4, 0.16); fx.boing(F(545), 0.2)                                          # "But it gets weirder"
fx.whoosh(F(575), 0.4, 0.16); fx.pop(F(600), 620, 0.16); fx.chime(F(630), 0.28)              # taxi: maps start working
fx.whoosh(F(664), 0.4, 0.16); fx.pop(F(676), 560, 0.16); fx.chime(F(716), 0.3)              # hotel: the text goes through, mom replies
fx.paper(F(760), 0.3, 0.18); fx.creak(F(790), 0.5, 0.14, 200)                                # the clerk hunts for a pin
fx.pop(F(904), 640, 0.18)                                                                    # "39TH"
fx.pop(F(1034), 560, 0.18); fx.pop(F(1040), 620, 0.16); fx.pop(F(1104), 600, 0.16); fx.pop(F(1126), 680, 0.16)   # eSIM tags
fx.whoosh(F(1174), 0.4, 0.16); fx.pop(F(1176), 600, 0.16); fx.pop(F(1214), 660, 0.18); fx.sparkle(F(1232), 0.14, 4, 0.8, 2400)   # home: Wi-Fi, scan, SiMClaire
fx.whoosh(F(1272), 0.5, 0.14); fx.pop(F(1284), 640, 0.18); fx.chime(F(1294), 0.3)            # landed: the toggle clicks ON
fx.pop(F(1325), 560, 0.18); fx.pop(F(1416), 600, 0.18); fx.pop(F(1452), 700, 0.18); fx.chime(F(1456), 0.26)   # "And if my phone doesn't...?", checks and unlocked
fx.pop(F(1500), 520, 0.2); fx.whoosh(F(1597), 0.4, 0.14); fx.sparkle(F(1650), 0.14, 4, 0.8, 2400); fx.chime(F(1652), 0.35)   # still forty in line, he's online with SiMClaire
render_stems(os.path.dirname(os.path.abspath(__file__)), DURATION, score, fx)
