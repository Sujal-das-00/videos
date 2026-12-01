"""Sound for "The Coffee You Never Drink" (58.20 s): warm acoustic bed (no drums) -> lighter sepia flashback -> hush when the café fades -> swell as Naples brings it back -> warm ending.
Run:  npm run audio -- naples-suspended-coffee   (stems -> mix_raw.wav, levels locked to the voice; calm and sparse, see video.json musicDb / sfxDb)"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "audio"))
from kit import Score, Foley, render_stems

DURATION = 1746 / 30
F = lambda frame: frame / 30
score = Score(bpm=92, key="D", scale="major_pent", seed=7, drums=False, fade_in=3.0)
score.sections([
    (0.00, 31.80, "warm"),        # present-day Naples café: soft pad, gentle plucks
    (31.80, 40.15, "light"),      # "you see..." old working cafés (flashback): sparser, lighter
    (40.15, 41.00, "drone"),      # "It faded," : music thins out
    (41.00, 42.70, "build"),      # "then Naples brought it back." : swell
    (42.70, DURATION, "warm"),    # "the point was never the coffee" -> warm ending
])
fx = Foley(seed=11)
fx.air(F(0), 1.6, 0.05, "street"); fx.air(F(1412), 5.0, 0.05, "street")                   # alley ambience on the two street shots
fx.coins(F(52), 2, 0.09, 0.3); fx.slide(F(78), 0.3, 0.22)                                   # pay for two coffees, one cup slides over
fx.hiss(F(205), 0.7, 0.18); fx.register(F(232), 0.22); fx.pop(F(240), 700, 0.2)             # espresso hiss, till rings, "x2" pops up
fx.boing(F(262), 0.2); fx.swish(F(296), 0.2, 0.2)                                           # tourist's double-take, the indignant point
fx.creak(F(395), 0.6, 0.18, 190)                                                            # the SOSPESO sign swings
fx.bell(F(480), 880, 0.28, 1.4); fx.steps(F(486), 2.2, 0.5, 0.16)                           # shop bell, the stranger shuffles in
fx.hiss(F(645), 0.9, 0.16); fx.slide(F(666), 0.4, 0.22); fx.coin(F(688), 3200, 0.18)         # coffee made, slid over, cup clink
fx.paper(F(698), 0.3, 0.25); fx.pop(F(732), 560, 0.2); fx.pop(F(769), 620, 0.2)             # no receipt / no questions / no names
fx.sparkle(F(905), 0.14, 4, 0.8, 2400); fx.chime(F(930), 0.3)                               # "a man you'll never meet": the penny drops
fx.whoosh(F(955), 0.5, 0.18)                                                                # into the flashback
fx.coins(F(1092), 3, 0.08, 0.28); fx.sparkle(F(1124), 0.12, 4, 0.8, 2400)                   # good day pays for a bad day
fx.pop(F(1166), 520, 0.18); fx.pop(F(1180), 640, 0.18); fx.boing(F(1190), 0.2)              # two old men argue the year
fx.creak(F(1208), 0.8, 0.16, 170)                                                           # the café fades
fx.riser(F(1230), 1.4, 0.16); fx.sparkle(F(1262), 0.14, 5, 0.9, 2400); fx.chime(F(1272), 0.28)   # ...Naples brought it back
fx.bell(F(1288), 659, 0.2, 2.0)                                                             # "the point was never the coffee"
fx.coins(F(1570), 2, 0.09, 0.3); fx.slide(F(1604), 0.3, 0.22); fx.paper(F(1632), 0.3, 0.2) # pay again, one cup, a chalk mark
fx.chime(F(1640), 0.3)
fx.bell(F(1690), 784, 0.22, 1.6); fx.steps(F(1676), 1.6, 0.5, 0.14); fx.sparkle(F(1712), 0.14, 4, 0.8, 2400); fx.chime(F(1722), 0.4)   # a stranger drinks the other
render_stems(os.path.dirname(os.path.abspath(__file__)), DURATION, score, fx)
