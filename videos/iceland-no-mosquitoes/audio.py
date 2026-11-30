"""Sound for "Iceland: the country with no mosquitoes" (71.63 s): calm, dry, deadpan. Light drum-free music that swells in slowly, a hush for the night garden,
a soft return after "Moths!", then a HARD STOP before the last line so "meet a moth" is heard alone, with one chime on "moth".
Run:  npm run audio -- iceland-no-mosquitoes   (stems -> mix_raw.wav, levels locked to the voice)"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "audio"))
from kit import Score, Foley, render_stems

DURATION = 2149 / 30
F = lambda frame: frame / 30
score = Score(bpm=92, key="D", scale="major_pent", seed=11, drums=False, fade_in=3.0)   # calm acoustic bed, no percussion, smooth swell-in
score.sections([
    (0.00, 47.00, "warm"),          # the funny part: gentle pad + soft plucks under the deadpan voice
    (47.00, 53.80, "drone"),        # "Then, October twenty twenty-five...": hushed night garden, rope, moths
    (53.80, 68.40, "warm"),         # "Moths!" and the aftermath: music comes back softly
    (68.40, DURATION, "silent"),    # hard stop: "defeated by a man who just wanted to meet a moth."
])
fx = Foley(seed=5)
# Sparse and soft: only sounds that carry a joke or a picture. SFX sit well under the music (video.json: sfxDb).
fx.sparkle(F(8), 0.16, 4, 0.8, 2400)                                                    # trophy glints
fx.thunk(F(88), 90, 0.3, 0.25)                                                          # scoreboard pops in
fx.stamp(F(139), 0.45)                                                                  # "Ever." stamp
fx.pop(F(228), 330, 0.22, 0.2); fx.sparkle(F(238), 0.14, 3, 0.5, 2200)                  # the wine bottle pops up
fx.steps(F(399), 0.55, 0.22, 0.2)                                                       # the penguin waddles into the freezer
fx.creak(F(385), 0.5, 0.18, 190); fx.thunk(F(424), 70, 0.35, 0.3)                       # the giant freezer opens and shuts
fx.pop(F(454), 640, 0.14); fx.pop(F(468), 700, 0.14); fx.pop(F(484), 760, 0.14)         # LAKES / MARSHES / LIGHT ALL NIGHT
fx.bell(F(540), 880, 0.16, 1.4)                                                         # the buffet menu: ding
fx.whoosh(F(592), 0.9, 0.1, -0.7, 0.7)                                                  # tumbleweed
fx.pop(F(652), 560, 0.18); fx.pop(F(676), 520, 0.14); fx.pop(F(696), 600, 0.14)          # question marks
fx.pop(F(799), 480, 0.16); fx.pop(F(820), 720, 0.16); fx.pop(F(830), 480, 0.16); fx.pop(F(851), 720, 0.16)   # freeze / thaw flips
fx.boing(F(902), 0.2); fx.boing(F(932), 0.22); fx.sparkle(F(932), 0.14, 4, 0.6, 2400)  # egg wakes, gets excited
fx.sparkle(F(982), 0.12, 5, 0.7, 3200); fx.thunk(F(1000), 110, 0.4, 0.3)                # frost, then ice
fx.splash(F(1132), 0.18, 0.3)                                                           # spits the water
fx.whoosh(F(1306), 0.5, 0.2, -0.3, 0.8)                                                 # "nope": the mosquito zooms off
fx.thunk(F(1357), 100, 0.22, 0.25)                                                      # empty folder, dust
fx.slide(F(1391), 0.35, 0.2)                                                            # the zip closes
fx.chime(F(1444), 0.25, 2.0); fx.paper(F(1473), 0.25, 0.2)                              # October 2025
fx.pop(F(1512), 300, 0.16)                                                              # wine on the rope
fx.riser(F(1596), 0.85, 0.16); fx.sting(F(1616), 0.35)                                  # "Moths!"
fx.pop(F(1665), 500, 0.2); fx.pop(F(1679), 560, 0.2); fx.pop(F(1686), 640, 0.22)        # three mosquitoes
fx.thunk(F(1753), 140, 0.4, 0.25); fx.sparkle(F(1755), 0.14, 4, 0.5, 3000)              # the trophy cracks
fx.boom(F(1843), 0.22, 1.2)                                                             # ship horn
fx.thunk(F(1884), 90, 0.45, 0.3); fx.pop(F(1891), 540, 0.2); fx.stamp(F(1905), 0.35)    # the parcel lands, pops open, DELIVERED
fx.sparkle(F(2126), 0.1, 3, 0.5, 2600)                                                  # the moth lands on his finger
fx.chime(F(2139), 0.5, 3.0)                                                             # "moth." one warm chime in the silence
render_stems(os.path.dirname(os.path.abspath(__file__)), DURATION, score, fx)
