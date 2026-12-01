"""Sound for "A Hundred Dollars, A Millionaire" (63.23 s): playful drum-free bed -> lighter during the four-country montage -> warm Hanoi corner -> warm night -> loop ending.
Run:  npm run audio -- millionaire-100   (stems -> mix_raw.wav, levels locked to the voice; calm and sparse, see video.json musicDb / sfxDb)"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "audio"))
from kit import Score, Foley, render_stems

DURATION = 1897 / 30
F = lambda frame: frame / 30
score = Score(bpm=100, key="C", scale="major_pent", seed=9, drums=False, fade_in=3.0)
score.sections([
    (0.00, 17.30, "warm"),       # exchange booth: friendly pad + plucks
    (17.30, 31.90, "light"),     # "But it gets weirder": the four-country montage, brighter and lighter
    (31.90, 40.40, "warm"),      # the doubt and "You see..."
    (40.40, 51.80, "light"),     # Hanoi corner, beer
    (51.80, 57.00, "warm"),      # midnight
    (57.00, DURATION, "warm"),   # loop ending
])
fx = Foley(seed=13)
fx.air(F(1214), 8.0, 0.05, "street")                                                       # Hanoi street bed
fx.slide(F(36), 0.3, 0.2); fx.register(F(66), 0.2); fx.coins(F(70), 3, 0.07, 0.25)          # $100 slid over, till rings, notes counted
fx.sparkle(F(90), 0.14, 4, 0.8, 2400); fx.slide(F(124), 0.3, 0.2); fx.sparkle(F(170), 0.14, 4, 0.8, 2400)   # a brick of cash slides back
fx.chime(F(264), 0.3)                                                                      # "you're a millionaire"
fx.pop(F(318), 560, 0.18); fx.pop(F(372), 640, 0.18)                                       # friend's calculator pops up
fx.sparkle(F(440), 0.14, 4, 0.8, 2400); fx.pop(F(478), 700, 0.2)                           # "I got two point six"
fx.whoosh(F(519), 0.4, 0.16); fx.boing(F(535), 0.2)                                         # "But it gets weirder"
fx.whoosh(F(561), 0.4, 0.16); fx.coins(F(590), 6, 0.06, 0.25); fx.pop(F(650), 700, 0.2)     # Indonesia: the stack grows
fx.whoosh(F(702), 0.4, 0.16)
for k in range(6): fx.pop(F(733 + 7 * k), 520 + 60 * k, 0.16)                                # Uzbekistan: six giant notes, one by one
fx.whoosh(F(784), 0.4, 0.16); fx.coins(F(800), 5, 0.06, 0.25)                               # Laos
fx.pop(F(854), 620, 0.18); fx.pop(F(874), 680, 0.18); fx.pop(F(894), 740, 0.18)             # Millionaire x3
fx.boing(F(940), 0.22); fx.paper(F(1004), 0.3, 0.2)                                         # the wallet won't close, a note is flicked
fx.pop(F(1096), 560, 0.18); fx.pop(F(1156), 640, 0.18)                                      # "big number" / "what it buys" tags
fx.steps(F(1224), 2.0, 0.5, 0.14); fx.pop(F(1286), 620, 0.18)                               # walks to the corner, "BEER!"
fx.pop(F(1316), 560, 0.18); fx.hiss(F(1330), 0.5, 0.14); fx.pop(F(1348), 640, 0.18); fx.slide(F(1372), 0.3, 0.2)   # brewed that morning, 5-10k dong, glass slides over
for k in range(5): fx.pop(F(1424 + 12 * k), 480 + 50 * k, 0.12)                              # a hundred glasses
fx.pop(F(1500), 660, 0.18); fx.chime(F(1540), 0.3)                                          # a round for the street
fx.coin(F(1580), 3200, 0.16); fx.bell(F(1586), 784, 0.18, 1.4); fx.coin(F(1600), 3400, 0.14)  # glasses clink at midnight
fx.pop(F(1646), 560, 0.18); fx.sparkle(F(1675), 0.14, 4, 0.8, 2400); fx.chime(F(1682), 0.28)   # ~$60 left, still a millionaire
fx.slide(F(1735), 0.3, 0.2); fx.coins(F(1762), 3, 0.07, 0.25); fx.steps(F(1795), 2.4, 0.5, 0.14); fx.sparkle(F(1800), 0.14, 4, 0.8, 2400); fx.chime(F(1845), 0.3)   # loop: hands over $100, walks home
render_stems(os.path.dirname(os.path.abspath(__file__)), DURATION, score, fx)
