"""Instruments + a small section-based composer. Music is cut to picture: each section starts on a downbeat at its start time."""
import numpy as np
from dsp import SR, tt, secs, lp, hp, bp, shelf, ad, adsr, fade, sat, noise, norm, chorus, vdelay, Bus, master, midi_hz, peak_eq

KEYS = {"C": 0, "C#": 1, "D": 2, "Eb": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "Ab": 8, "A": 9, "Bb": 10, "B": 11}
SCALES = {"major_pent": [0, 2, 4, 7, 9], "minor_pent": [0, 3, 5, 7, 10], "hirajoshi": [0, 2, 3, 7, 8], "yo": [0, 2, 5, 7, 9], "major": [0, 2, 4, 5, 7, 9, 11]}
PROG = [(0, [0, 4, 7]), (-3, [0, 3, 7]), (-7, [0, 4, 7]), (-5, [0, 4, 7])]        # I vi IV V  (root offset from the key, triad)


# ---------------- instruments (mono arrays, peak ~1) ----------------
def koto(f, dur=0.9, vel=1.0, rng=None):
    """Plucked string: inharmonic additive partials, bright attack that darkens quickly, wooden body, pick click."""
    n = secs(dur + 0.25); t = tt(n); y = np.zeros(n); B = 0.00035
    for k in range(1, 13):
        fk = f * k * np.sqrt(1 + B * k * k)
        if fk > 12000: break
        tau = 0.55 / (1 + 0.55 * (k - 1)) * (0.7 + 0.5 * vel)
        y += np.sin(2 * np.pi * fk * t + k) * np.exp(-t / tau) / (k ** 0.85)
    r = rng or np.random.default_rng(1)
    click = hp(lp(noise(n, r), 6000, 2), 1500, 2) * np.exp(-t / 0.004) * 0.5
    body = bp(click * 4, 180, 420, 2) * np.exp(-t / 0.05) * 0.6
    return fade(norm(y + click + body) * vel, 0.001, 0.12)


def kalimba(f, dur=0.8, vel=1.0):
    """Soft tuned-bar sound (1 : 5.4 : 11.6 partials)."""
    n = secs(dur + 0.2); t = tt(n)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.55) + 0.28 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.09) + 0.09 * np.sin(2 * np.pi * f * 11.6 * t) * np.exp(-t / 0.04)
    y += 0.5 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / 0.2)
    return fade(norm(y) * vel, 0.001, 0.1)


def marimba(f, dur=0.5, vel=1.0):
    n = secs(dur + 0.1); t = tt(n)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.28) + 0.35 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-t / 0.07) + 0.12 * np.sin(2 * np.pi * f * 9.9 * t) * np.exp(-t / 0.03)
    return fade(norm(y) * vel, 0.001, 0.06)


def bell(f, dur=2.0, vel=1.0):
    """Glockenspiel / temple bell: inharmonic partials with long shimmering decay."""
    n = secs(dur); t = tt(n); y = np.zeros(n)
    for r, a, tau in [(1, 1, 1.4), (2.76, 0.5, 0.9), (5.4, 0.3, 0.5), (8.93, 0.18, 0.3), (13.3, 0.08, 0.15)]:
        y += a * np.sin(2 * np.pi * f * r * t + r) * np.exp(-t / tau)
    y *= 1 + 0.12 * np.sin(2 * np.pi * 5.5 * t) * np.exp(-t / 0.8)
    return fade(norm(y) * vel, 0.0005, 0.2)


def pluck_bass(f, dur=0.45, vel=1.0):
    n = secs(dur + 0.1); t = tt(n)
    y = 0.8 * np.sin(2 * np.pi * f * t) + 0.75 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.25) + 0.45 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / 0.14) + 0.2 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / 0.08)
    y = sat(y * np.exp(-t / (dur * 0.7)) * np.minimum(1, t / 0.004), 1.8)
    return fade(hp(lp(norm(y), 1400, 2), 45, 2) * vel, 0.002, 0.06)


def pad(freqs, dur, vel=1.0, rng=None):
    """Warm string-ish pad: detuned band-limited saws, slow swell, chorus."""
    rng = rng or np.random.default_rng(2); n = secs(dur); t = tt(n); y = np.zeros(n)
    for f in freqs:
        for det in (-0.0035, 0, 0.0035):
            fo = f * (1 + det); ph = rng.uniform(0, 6.28)
            for k in range(1, int(min(3200, SR * 0.4) / fo) + 1):
                y += np.sin(2 * np.pi * fo * k * t + ph * k) / k * (0.92 ** k)
    y = lp(y, 1500, 2) * adsr(n, 0.35, 0.2, 0.85, 0.5)
    return chorus(norm(y) * vel, rng, 5.0, 0.28, 2)


def kick(vel=1.0):
    n = secs(0.45); t = tt(n); f = 48 + 110 * np.exp(-t / 0.028)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.2) + 0.25 * np.sin(2 * np.pi * 46 * t) * np.exp(-t / 0.35)
    y += hp(noise(n, np.random.default_rng(5)), 2000, 2) * np.exp(-t / 0.003) * 0.3
    return fade(sat(norm(y), 1.4) * vel, 0.0005, 0.05)


def taiko(vel=1.0):
    """Big drum: pitch-dropping membrane, skin slap, long body."""
    n = secs(0.9); t = tt(n); f = 62 + 85 * np.exp(-t / 0.05)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.32)
    y += 0.4 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * np.exp(-t / 0.08)
    y += lp(noise(n, np.random.default_rng(6)), 900, 2) * np.exp(-t / 0.03) * 0.6
    return fade(sat(norm(y), 1.5) * vel, 0.0005, 0.1)


def clap(vel=1.0, rng=None):
    rng = rng or np.random.default_rng(7); n = secs(0.3); t = tt(n); y = np.zeros(n)
    for k, d in enumerate([0, 0.011, 0.022, 0.034]):
        i = secs(d); seg = bp(noise(n - i, rng), 900, 5200, 2) * np.exp(-tt(n - i) / (0.012 if k < 3 else 0.09)); y[i:] += seg * (0.7 + 0.1 * k)
    return fade(norm(y) * vel, 0.0005, 0.05)


def snare(vel=1.0, rng=None):
    rng = rng or np.random.default_rng(8); n = secs(0.3); t = tt(n)
    y = bp(noise(n, rng), 1200, 7000, 2) * np.exp(-t / 0.07) + 0.7 * np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.05)
    return fade(norm(y) * vel, 0.0005, 0.05)


def hat(vel=1.0, open_=False, rng=None):
    rng = rng or np.random.default_rng(9); n = secs(0.25 if open_ else 0.08); t = tt(n)
    y = hp(noise(n, rng), 7000, 3) * np.exp(-t / (0.09 if open_ else 0.018))
    return fade(norm(y) * vel * 0.8, 0.0003, 0.02)


def block(vel=1.0):
    n = secs(0.12); t = tt(n)
    y = np.sin(2 * np.pi * 1150 * t) * np.exp(-t / 0.018) + 0.6 * np.sin(2 * np.pi * 1730 * t) * np.exp(-t / 0.012)
    return fade(norm(y) * vel, 0.0003, 0.02)


def shaker(vel=1.0, rng=None):
    rng = rng or np.random.default_rng(10); n = secs(0.09); t = tt(n)
    return norm(bp(noise(n, rng), 3500, 9500, 2) * np.minimum(1, t / 0.02) * np.exp(-t / 0.03)) * vel * 0.7


def riser(dur, rng=None):
    rng = rng or np.random.default_rng(11); n = secs(dur); t = tt(n); u = t / dur
    nz = noise(n, rng); out = np.zeros(n); seg = 24
    for k in range(seg):                                              # filter sweep in blocks
        a, b = int(k * n / seg), int((k + 1) * n / seg); fc = 300 * (30 ** ((k + 0.5) / seg))
        out[a:b] = bp(nz, fc * 0.6, fc * 1.6, 2)[a:b]
    out *= u ** 2.2; tone = np.sin(2 * np.pi * np.cumsum(180 + 900 * u ** 2) / SR) * u ** 3 * 0.25
    return fade(norm(out + tone) * 0.8, 0.01, 0.01)


def impact(dur=1.8, vel=1.0, rng=None):
    rng = rng or np.random.default_rng(12); n = secs(dur); t = tt(n)
    sub = np.sin(2 * np.pi * np.cumsum(30 + 70 * np.exp(-t / 0.06)) / SR) * np.exp(-t / 0.7)
    body = lp(noise(n, rng), 700, 2) * np.exp(-t / 0.25) * 0.8 + hp(lp(noise(n, rng), 6000, 2), 1500, 2) * np.exp(-t / 0.05) * 0.5
    return fade(sat(norm(sub + body), 1.3) * vel, 0.0008, 0.2)


# ---------------- patterns ----------------
P16 = lambda s: [c != "." for c in s.replace(" ", "")], lambda s: [1.0 if c == "X" else 0.7 if c == "x" else 0.0 for c in s.replace(" ", "")]
MOODS = {
    #            kick              clap/snare          hat                 block               taiko               shaker              bass                 koto arp            marimba/kalimba
    "drive":  dict(kick="X...x...X...x.x.", snare="....X.......X...", hat="x.x.x.x.x.x.x.xx", block="..x...x...x...x.", taiko="X...............", shaker="x.xxx.xxx.xxx.xx", bass="X..x..x.X..x..x.", arp="x.xx.x.xx.xx.x.x", mel="................", pad=1.0, vol=1.0),
    "groove": dict(kick="X.......x.......", snare="....x.......x...", hat="..x...x...x...x.", block="x..x..x.x..x..x.", taiko="................", shaker="x.x.x.x.x.x.x.x.", bass="X.....x.X.......", arp="x.x.x.x.x.x.x.x.", mel="..x.....x.......", pad=0.9, vol=0.9),
    "light":  dict(kick="................", snare="................", hat="................", block="x..x..x.x.x...x.", taiko="................", shaker="x.xxx.xxx.xxx.xx", bass="X.....x...x.....", arp="x...x...x...x...", mel="x.x...x.x...x...", pad=0.7, vol=0.8),
    "warm":   dict(kick="X...............", snare="................", hat="................", block="................", taiko="................", shaker="x...x...x...x...", bass="X.......x.......", arp="x...x...x...x...", mel="x.......x.x.....", pad=1.0, vol=0.8),
    "build":  dict(kick="X...X...X...X...", snare="................", hat="x.x.x.x.x.x.x.x.", block="................", taiko="................", shaker="xxxxxxxxxxxxxxxx", bass="X...X...X...X...", arp="xxxxxxxxxxxxxxxx", mel="................", pad=1.0, vol=0.9),
    "drone":  dict(kick="................", snare="................", hat="................", block="................", taiko="................", shaker="................", bass="................", arp="................", mel="................", pad=0.0, vol=0.7),
}


class Score:
    def __init__(self, bpm=112, key="D", scale="major_pent", seed=1, swing=0.0, drums=True, fade_in=0.0):
        """drums=False -> a calm acoustic bed (pad, bass, koto/kalimba, bells, risers) with no percussion. fade_in: seconds of smooth swell at the very start."""
        self.bpm, self.key, self.scale, self.swing, self.drums, self.fade_in = bpm, KEYS[key], SCALES[scale], swing, drums, fade_in
        self.beat = 60 / bpm; self.step = self.beat / 4; self.rng = np.random.default_rng(seed); self._sections = []

    def sections(self, secs_): self._sections = list(secs_)

    def note(self, deg, octave=5):
        """degree index (can exceed the scale length) -> midi note around the given octave"""
        L = len(self.scale); o, d = divmod(int(deg), L); return 12 * (octave + 1) + self.key + self.scale[d] + 12 * o

    def render(self, duration, hard_stops=True):
        N = secs(duration + 3.0); bus = Bus(N); tail = Bus(N); r = self.rng
        jit = lambda: r.uniform(-0.005, 0.005); vj = lambda: r.uniform(0.9, 1.1)
        for (t0, t1, mood) in self._sections:
            if mood == "silent": continue
            if mood == "drone": self._drone(tail, t0, t1); continue
            M = MOODS[mood]; bar_len = self.step * 16; bar = 0; tb = t0
            while tb < t1 - 0.02:
                root_off, triad = PROG[bar % 4]; root = 12 * 3 + self.key + root_off + (12 if root_off < -4 else 0)
                dur_bar = min(bar_len, t1 - tb)
                if M["pad"] > 0:
                    chord = [midi_hz(root + 12 + x) for x in triad] + [midi_hz(root)]
                    bus.add(fade(pad(chord, dur_bar + 0.3, 1.0, r), 0.01, 0.25), tb, 0.34 * M["pad"] * M["vol"], 0.0, {"hall": 0.5})
                for s in range(16):
                    ts = tb + s * self.step + (self.step * self.swing if s % 2 else 0) + jit()
                    if ts >= t1 - 0.01 or s * self.step >= dur_bar: break
                    g = M["vol"]; ramp = 1.0
                    if mood == "build": ramp = 0.45 + 0.55 * min(1, (ts - t0) / max(0.5, t1 - t0))
                    on = lambda key: M[key][s] != "."
                    acc = lambda key: 1.0 if M[key][s] == "X" else 0.75
                    D = self.drums
                    if D and on("kick"): bus.add(kick(1), ts, 0.36 * acc("kick") * g * vj(), 0.0)
                    if D and on("taiko"): bus.add(taiko(1), ts, 0.30 * g, 0.0, {"hall": 0.35})
                    if D and on("snare"): bus.add(clap(1, r), ts, 0.34 * acc("snare") * g * vj(), 0.05, {"plate": 0.35})
                    if D and on("hat"): bus.add(hat(1, False, r), ts, 0.20 * acc("hat") * g * ramp * vj(), 0.3)
                    if D and on("shaker"): bus.add(shaker(1, r), ts, 0.16 * g * ramp * vj(), -0.3)
                    if D and on("block"): bus.add(block(1), ts, 0.22 * g * vj(), 0.18, {"room": 0.15})
                    if on("bass"): bus.add(pluck_bass(midi_hz(root), min(0.5, self.step * 3), 1), ts, 0.30 * acc("bass") * g, 0.0)
                    if on("arp"):
                        k = (bar * 3 + s) % 10; deg = [0, 2, 4, 2, 5, 4, 2, 3, 1, 4][k]
                        bus.add(koto(midi_hz(self.note(deg, 5)), 0.8, 0.8 * acc("arp"), r), ts, 0.38 * g * ramp * vj(), 0.45 if (s // 2) % 2 else -0.45, {"room": 0.28, "hall": 0.12})
                    if on("mel"):
                        deg = [4, 5, 7, 5, 4, 2, 4, 1][(bar * 2 + s // 4) % 8]
                        bus.add(kalimba(midi_hz(self.note(deg, 5 if mood != "warm" else 4)), 0.9, 0.9), ts, 0.40 * g * vj(), 0.12, {"room": 0.2, "hall": 0.22})
                tb += bar_len; bar += 1
            if mood == "build":                                           # riser + snare roll in the last ~1.8 s
                rd = min(1.9, t1 - t0); tail.add(riser(rd, r), t1 - rd, 0.30, 0.0, {"hall": 0.15})
                nroll = int(rd / (self.step / 2)) if self.drums else 0
                for k in range(nroll):
                    u = k / max(1, nroll - 1); tt_ = t1 - rd + k * (self.step / 2)
                    if tt_ < t1 - 0.02: bus.add(snare(1, r), tt_, 0.10 + 0.22 * u, 0.0, {"plate": 0.2})
            elif self.drums and mood in ("drive", "groove"):                             # end-of-section fill
                for k, (dt, g_) in enumerate([(0.30, 0.18), (0.22, 0.24), (0.14, 0.30), (0.07, 0.36)]):
                    if t1 - dt > t0: bus.add(snare(1, r), t1 - dt, g_, 0.0, {"plate": 0.25})
        dry = bus.render()
        if hard_stops:                                                    # the music dies exactly where a 'silent' or 'drone' section begins
            for (t0, t1, mood) in self._sections:
                if mood in ("silent", "drone") and t0 > 0.5:
                    i = secs(t0); fo = secs(0.05); dry[:, i - fo:i] *= np.linspace(1, 0, fo); dry[:, i:] = 0
        out = (dry + tail.render())[:, : secs(duration)]
        if self.fade_in > 0:
            n = secs(self.fade_in); u = np.linspace(0, 1, n); out[:, :n] *= (u * u * (3 - 2 * u))          # smoothstep swell
        return out

    def _drone(self, bus, t0, t1):
        d = t1 - t0; root = 12 * 2 + self.key
        for k, (m, g) in enumerate([(root, 1.0), (root + 7, 0.55), (root + 12, 0.45), (root + 16, 0.22)]):
            bus.add(fade(pad([midi_hz(m)], d + 0.5, 1.0, self.rng), 0.8, 0.8), t0, 0.16 * g, (-0.3, 0.3, -0.15, 0.2)[k], {"hall": 0.6})
        for k, (dt, deg) in enumerate([(0.6, 7), (1.5, 9), (2.2, 11)]):                 # slow sparkling bell notes
            if t0 + dt < t1: bus.add(bell(midi_hz(self.note(deg, 5)), 2.0, 0.7), t0 + dt, 0.10, 0.4 * (-1) ** k, {"hall": 0.6, "plate": 0.2})


def master_music(x2):
    y = master(x2, ceiling_db=-1.5, lowpass=16500, warmth_db=0.0, air_db=0.5)
    y = np.stack([shelf(c, 110, -5.0, "low") for c in y])          # keep the sub from swamping small speakers
    return np.stack([peak_eq(c, 2300, -2.5, 0.8) for c in y])        # static dip where the voice's consonants live (a fixed EQ, not ducking)
