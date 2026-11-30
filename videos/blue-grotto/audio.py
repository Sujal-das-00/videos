"""Sound for Blue Grotto (37.80 s): sunny groove -> comic squeeze -> hushed cave entry (music dies on 'heads down!') -> riser -> awe at the glowing blue
-> storm gag -> warm ending. Run:  npm run audio -- blue-grotto   (stems -> mix_raw.wav, levels locked to the voice)"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "audio"))
from kit import Score, Foley, render_stems

DURATION = 1134 / 30
F = lambda frame: frame / 30
score = Score(bpm=104, key="G", scale="major_pent", seed=4)
score.sections([
    (0.00, 7.00, "groove"),        # sunny Capri, the chase-free playful opening
    (7.00, 10.70, "light"),        # everyone squeezes in: comic pizzicato
    (10.70, 17.30, "drone"),       # music stops on "heads down!": hushed, only the cave and the chain
    (17.30, 19.36, "build"),       # "and then the cave opens up..."
    (19.36, 31.00, "warm"),        # glowing blue: awe, bells, pad, soft pulse
    (31.00, 34.27, "light"),        # waves too rough: wobbly comic
    (34.27, DURATION, "warm"),     # best view in Capri
])
fx = Foley(seed=6)
# beds
fx.air(F(0), F(520), 0.05, "wind"); fx.lap(F(0), F(500), 0.10, 0.6); fx.lap(F(519), F(410), 0.07, 0.45); fx.air(F(932), F(96), 0.10, "wind")
# hook / lie down
fx.pop(F(66), 700, 0.45); fx.swish(F(64), 0.25, 0.35); fx.swish(F(70), 0.25, 0.3); fx.swish(F(76), 0.25, 0.3); fx.creak(F(78), 0.5, 0.25)
fx.whoosh(F(0), 0.8, 0.35, -0.5, 0.5)
# Capri sign
fx.bell(F(124), 523, 0.3, 2.0, 0.3); fx.sparkle(F(126), 0.25, 4, 0.4)
# squeeze in
for k, fr in enumerate([212, 240, 266]): fx.pop(F(fr), 480 + 70 * k, 0.4); fx.creak(F(fr + 3), 0.4, 0.25, 190 + 20 * k); fx.splash(F(fr + 6), 0.25, 0.6)
# "heads down!"
fx.sting(F(326), 0.45); fx.whoosh(F(326), 0.4, 0.4); fx.swish(F(338), 0.22, 0.4); fx.swish(F(343), 0.22, 0.35); fx.thunk(F(348), 70, 0.5)
# approach, mouth, chain
fx.whoosh(F(396), 0.9, 0.3, 0.5, -0.5); fx.creak(F(420), 0.7, 0.25, 160); fx.chain(F(451), F(56), 0.45, 0.16); fx.splash(F(486), 0.3, 0.8)
fx.riser(F(470), 1.6, 0.35)
# reveal
fx.whoosh(F(519), 0.6, 0.45); fx.chime(F(521), 0.55); fx.sparkle(F(524), 0.45, 8, 1.0); fx.bell(F(580), 784, 0.4, 2.4); fx.sparkle(F(582), 0.4, 8, 1.0, 3200)
# question + diagram
fx.pop(F(640), 600, 0.4); fx.whoosh(F(672), 0.4, 0.4); fx.pop(F(676), 900, 0.35); fx.pop(F(718), 800, 0.35)
fx.riser(F(783), 0.9, 0.2); fx.sparkle(F(792), 0.3, 6, 1.4, 2600); fx.swish(F(850), 0.5, 0.3); fx.pop(F(852), 300, 0.3)
fx.chime(F(879), 0.5); fx.sparkle(F(881), 0.35, 7, 1.0)
# storm
fx.thunder(F(932), 0.7); fx.splash(F(942), 0.45, 1.4); fx.splash(F(972), 0.4, 1.3); fx.stamp(F(965), 0.8); fx.boom(F(966), 0.5)
# ending
fx.chime(F(1030), 0.4); fx.sparkle(F(1034), 0.3, 6, 1.0); fx.sparkle(F(1084), 0.3, 5, 0.8); fx.chime(F(1110), 0.55)
render_stems(os.path.dirname(os.path.abspath(__file__)), DURATION, score, fx)
