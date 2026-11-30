"""Synthesized music bed + SFX stems for the Japan-tipping short (mix.py levels them against voice.mp3)."""
import numpy as np, subprocess, wave

SR = 48000
DUR = 1148 / 30
N = int(DUR * SR)
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR

def load_voice():
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "voice.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    v = np.frombuffer(raw, np.float32).copy()
    out = np.zeros(N, np.float32); out[:min(N, len(v))] = v[:N]; return out

def env(n, a=0.005, r=0.2, sus=None):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)
    return e

def lp(x, k):  # one-pole low-pass, k in (0,1)
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc += k * (x[i] - acc); y[i] = acc
    return y

def lp_fast(x, cutoff):
    # FFT brick-ish low-pass (fast, fine for beds)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x)).astype(np.float32)

def hp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 - 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x)).astype(np.float32)

def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if i < N and j > i: buf[i:j] += sig[: j - i] * gain

midi = lambda m: 440 * 2 ** ((m - 69) / 12)


# ---------------- music: playful pentatonic pluck + taiko + wood-block, stops before "Two words" ----------------
music = np.zeros(N, np.float32)
BPM = 108; beat = 60 / BPM
PENT = [62, 64, 67, 69, 71, 74, 76]            # D major pentatonic-ish (D E G A B D' E')
prog = [(50, [62, 66, 69]), (47, [59, 62, 66]), (43, [55, 59, 62]), (45, [57, 61, 64])]   # D Bm G A
def pluck(f, dur=0.35, bright=0.5):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum((bright ** k) * np.sin(2 * np.pi * f * (k + 1) * t) / (k + 1) for k in range(6))
    return (s * env(n, 0.002, dur * 0.3)).astype(np.float32)
def pad(fs, dur):
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for f in fs: s += np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2 * f * t + 0.3 * np.sin(2 * np.pi * 4.5 * t))
    a = np.minimum(1, t / 0.25) * np.minimum(1, (dur - t) / 0.4).clip(0)
    return lp_fast((s * a).astype(np.float32), 1400) / len(fs)
def taiko():
    n = int(0.5 * SR); t = np.arange(n) / SR; f = 62 + 70 * np.exp(-t * 22)
    return ((np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)) + lp_fast(rng.standard_normal(n).astype(np.float32), 600) * np.exp(-t * 25) * 0.4).astype(np.float32)
def block():
    n = int(0.08 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1180 * t) * np.exp(-t * 60) * 0.7 + np.sin(2 * np.pi * 1760 * t) * np.exp(-t * 90) * 0.3).astype(np.float32)
MUSIC_END = 35.38                                # music dies right before "Two words."
bar = 0; tt = 0.0
while tt < MUSIC_END:
    root, ch = prog[bar % 4]
    place(music, pad([midi(m) for m in ch], beat * 4 * 0.98), tt, 0.09)
    for b in range(4):
        tb = tt + b * beat
        if tb >= MUSIC_END: break
        if b in (0, 2): place(music, taiko(), tb, 0.55 if b == 0 else 0.35)
        place(music, block(), tb + beat / 2, 0.25)
        place(music, pluck(midi(root), 0.35, 0.4), tb, 0.30)
        m1 = PENT[(bar * 3 + b * 2) % len(PENT)] + (12 if b == 3 else 0)
        place(music, pluck(midi(m1), 0.3, 0.55), tb + beat / 2, 0.16)
        if b % 2 == 1: place(music, pluck(midi(PENT[(bar + b) % len(PENT)] + 12), 0.22, 0.6), tb + beat * 0.75, 0.10)
    bar += 1; tt += beat * 4
i0 = int((MUSIC_END - 0.08) * SR); music[i0:] *= np.linspace(1, 0, N - i0) ** 8   # hard stop
# warm drone after the stop (the quiet "Two words." / "Arigatou gozaimasu." bed)
dn = int((DUR - MUSIC_END) * SR); td = np.arange(dn) / SR
drone = (np.sin(2 * np.pi * 73.4 * td) + 0.5 * np.sin(2 * np.pi * 110 * td) + 0.35 * np.sin(2 * np.pi * 146.8 * td)) * np.minimum(1, td / 0.8)
place(music, lp_fast(drone.astype(np.float32), 500), MUSIC_END, 0.10)

# ---------------- sfx ----------------
sfx = np.zeros(N, np.float32)
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)
def thunk(f0=90, d=0.3):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * t * (1 + 0.6 * np.exp(-t * 40))) * np.exp(-t * 14) + lp_fast(noise(d), 1200) * np.exp(-t * 30) * 0.5).astype(np.float32)
def rumble(d):
    n = int(d * SR); t = np.arange(n) / SR
    s = lp_fast(noise(d), 160) * 3 * np.minimum(1, t / 0.15) * np.exp(-t / (d * 0.45))
    return s.astype(np.float32)
def crash(d=1.2):
    n = int(d * SR); t = np.arange(n) / SR; s = np.zeros(n, np.float32)
    for k in range(14):
        tk = rng.uniform(0, d * 0.6); i = int(tk * SR); g = thunk(rng.uniform(60, 160), 0.35) * rng.uniform(0.3, 0.9)
        s[i:i + len(g)] += g[: n - i]
    s += lp_fast(noise(d), 2500) * np.exp(-t * 3) * 0.25
    return s
def cuckoo():
    out = []
    for f, d in [(740, 0.16), (587, 0.24)]:
        n = int(d * SR); t = np.arange(n) / SR
        out.append(np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.01) * np.exp(-t * 6)); out.append(np.zeros(int(0.06 * SR)))
    return np.concatenate(out).astype(np.float32)
def scrape(d=0.8):
    n = int(d * SR); t = np.arange(n) / SR
    s = noise(d) * (0.5 + 0.5 * np.sin(2 * np.pi * 13 * t)) * np.sin(np.pi * t / d)
    s = hp_fast(lp_fast(s, 5000), 1500)
    ring = np.sin(2 * np.pi * 1870 * t) * np.exp(-t * 3) * 0.2
    return (s * 0.6 + ring).astype(np.float32)
def ting():
    n = int(1.2 * SR); t = np.arange(n) / SR
    return (sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in [(2093, 4), (3136, 6), (4186, 8)]) * 0.3).astype(np.float32)
def sting():
    n = int(2.0 * SR); t = np.arange(n) / SR
    low = np.sin(2 * np.pi * 41 * t) * np.exp(-t * 1.5) * 1.2
    hit = lp_fast(noise(2.0), 900) * np.exp(-t * 6) * 0.8
    stab = brass([midi(45), midi(48), midi(51)], 1.4); s = low + hit; s[: len(stab)] += stab * 2.2 * np.exp(-np.arange(len(stab)) / SR * 2)
    return s.astype(np.float32)
def creak(d=0.6, f0=140):
    n = int(d * SR); t = np.arange(n) / SR
    rate = f0 * (1 + 0.35 * np.sin(2 * np.pi * 1.3 * t / d))
    ph = np.cumsum(rate) / SR; pulses = (np.mod(ph, 1) < 0.08).astype(np.float32)
    s = lp_fast(pulses * (0.6 + 0.4 * rng.random(n).astype(np.float32)), 2200) * np.sin(np.pi * t / d)
    return hp_fast(s, 200) * 2.5
def snap():
    d = 0.5; n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(noise(d), 800) * np.exp(-t * 18) * 1.4 + np.pad(thunk(120, 0.4), (0, n - int(0.4 * SR))) * 0.6).astype(np.float32)
def splash(d=1.0):
    n = int(d * SR); t = np.arange(n) / SR
    s = lp_fast(noise(d), 4000) * (np.exp(-t * 4) * np.minimum(1, t / 0.01)) + lp_fast(noise(d), 400) * np.exp(-t * 7) * 1.5
    return s.astype(np.float32)
def whoosh(d=0.5):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), 1500) * np.sin(np.pi * t / d) ** 2 * 0.6).astype(np.float32)
def snore(d=1.1):
    n = int(d * SR); t = np.arange(n) / SR
    buzz = (np.mod(np.cumsum(60 + 25 * np.sin(np.pi * t / d)) / SR, 1) < 0.3).astype(np.float32)
    return (lp_fast(buzz * 0.5 + noise(d) * 0.15, 700) * np.sin(np.pi * t / d) ** 2).astype(np.float32)
def leaves(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(lp_fast(noise(d), 6000), 2500) * (0.3 + 0.3 * np.sin(2 * np.pi * 0.7 * t) ** 2) * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.4)).astype(np.float32)
def water(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), 900) * 0.5 + hp_fast(lp_fast(noise(d), 3000), 1200) * 0.15 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * t))).astype(np.float32)


def steps(d, rate=0.28, g=1.0):
    out = np.zeros(int(d * SR), np.float32)
    k = 0
    while k * rate < d - 0.05:
        i = int(k * rate * SR); s = thunk(95 + 25 * (k % 2), 0.12) * 0.5 + hp_fast(noise(0.04), 2500)[: int(0.04 * SR)].repeat(1)[:0].sum() if False else thunk(95 + 25 * (k % 2), 0.12) * 0.5
        out[i:i + len(s)] += s[: len(out) - i] * g; k += 1
    return out
def paper(d=0.25):
    n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(lp_fast(noise(d), 7000), 1800) * np.exp(-t * 14) * np.minimum(1, t / 0.01) * 0.8).astype(np.float32)
def coin(f=2600, d=0.5):
    n = int(d * SR); t = np.arange(n) / SR
    return ((np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 9) * np.minimum(1, t / 0.002) * 0.5).astype(np.float32)
def sparkle_s(d=0.9):
    n = int(d * SR); t = np.arange(n) / SR; s = np.zeros(n, np.float32)
    for k, f in enumerate([2349, 2794, 3136, 3951, 4699]):
        i = int(k * 0.09 * SR); m = n - i
        s[i:] += (np.sin(2 * np.pi * f * t[:m]) * np.exp(-t[:m] * 7) * 0.4).astype(np.float32)
    return s
def pop(f0=520, d=0.18):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * np.cumsum(f0 * (1 + 2.0 * np.exp(-t * 30))) / SR) * np.exp(-t * 18)).astype(np.float32)
def hiss(d=0.35):
    n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(noise(d), 2500) * np.exp(-t * 7) * 0.5).astype(np.float32)
def idle_car(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(np.sin(2 * np.pi * 38 * t) + 0.5 * np.sin(2 * np.pi * 76 * t) + noise(d) * 0.05, 300) * (1 + 0.15 * np.sin(2 * np.pi * 4 * t))).astype(np.float32)
def bell(d=2.2):
    n = int(d * SR); t = np.arange(n) / SR
    return (sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in [(392, 1.6), (784, 2.2), (1176, 3.0), (1568, 4.0)]) * 0.35).astype(np.float32)
def chime_end(d=2.6):
    n = int(d * SR); t = np.arange(n) / SR
    return (sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in [(1174.7, 1.4), (1480, 1.8), (1760, 2.1), (2349, 2.6)]) * 0.35 * np.minimum(1, t / 0.01)).astype(np.float32)
def low_hit(d=1.4):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 46 * t) * np.exp(-t * 3.2) * 1.1 + lp_fast(noise(d), 500) * np.exp(-t * 9) * 0.5).astype(np.float32)

F = lambda f: f / 30
# ---- shot 1 hook (0-100): chase, impact on "street!"
place(sfx, steps(3.2, 0.24, 0.55), 0.0, 0.5); place(sfx, steps(3.2, 0.2, 0.6), 0.05, 0.35)
place(sfx, paper(0.5), F(4), 0.35); place(sfx, paper(0.4), F(40), 0.3)
place(sfx, whoosh(0.8), F(26), 0.55)                 # camera pulls back
place(sfx, low_hit(1.0), F(89), 0.55)                # "chased down the street!"
# ---- shot 2 dinner (101-199)
place(sfx, coin(1400, 0.4), F(110), 0.35); place(sfx, coin(1650, 0.35), F(122), 0.3)       # bowls clink
place(sfx, whoosh(0.3), F(132), 0.35); place(sfx, paper(0.3), F(158), 0.5); place(sfx, thunk(150, 0.12), F(166), 0.3)   # cash on table
place(sfx, steps(0.9, 0.3, 0.5), F(176), 0.4)
# ---- shot 3 chase (200-329): time-jump flash, door, run
place(sfx, whoosh(0.5), F(198), 0.7); place(sfx, scrape(0.35), F(203), 0.35); place(sfx, thunk(110, 0.2), F(206), 0.8)
place(sfx, steps(4.2, 0.2, 0.8), F(206), 0.55); place(sfx, whoosh(0.7), F(226), 0.45); place(sfx, whoosh(0.8), F(262), 0.4)
place(sfx, paper(0.8), F(210), 0.25)
# ---- shot 4 "not angry / thinks you forgot it" (330-411)
place(sfx, pop(700, 0.2), F(337), 0.6); place(sfx, coin(2200, 0.5), F(339), 0.4)            # exclamation
place(sfx, sparkle_s(1.0), F(374), 0.4)
# ---- shot 5 taxi (412-559)
place(sfx, idle_car(5.0), F(412), 0.30); place(sfx, hiss(0.4), F(414), 0.5); place(sfx, thunk(90, 0.3), F(436), 0.6)
place(sfx, paper(0.35), F(472), 0.5); place(sfx, whoosh(0.3), F(480), 0.3)
for k, f in enumerate([500, 507, 514]): place(sfx, coin(2400 + 200 * k, 0.45), F(f), 0.55)
place(sfx, sparkle_s(0.9), F(522), 0.3); place(sfx, thunk(90, 0.3), F(552), 0.35)
# ---- shot 6 "Why? ... standard" (560-719)
place(sfx, pop(480, 0.25), F(566), 0.7); place(sfx, whoosh(0.5), F(594), 0.4); place(sfx, sparkle_s(1.1), F(604), 0.45)
for k in range(4): place(sfx, whoosh(0.22), F(668) + k * 0.28, 0.28)                       # head shake
place(sfx, coin(1800, 0.3), F(712), 0.25)
# ---- shot 7 service charge (720-849)
place(sfx, whoosh(0.5), F(726), 0.35)
for k in range(5): place(sfx, paper(0.12), F(792) + k * 0.12, 0.3)                          # pen scratch
place(sfx, coin(3100, 0.8), F(826), 0.55); place(sfx, coin(2300, 0.6), F(830), 0.4); place(sfx, sparkle_s(0.9), F(830), 0.3)   # ka-ching
# ---- shot 8 tour guide (850-989)
place(sfx, whoosh(0.9), F(850), 0.5); place(sfx, bell(2.4), F(866), 0.45)
place(sfx, paper(0.35), F(925), 0.5); place(sfx, whoosh(0.4), F(950), 0.3); place(sfx, sparkle_s(1.0), F(956), 0.45)
# ---- shot 9 payoff (990-1147)
place(sfx, pop(520, 0.2), F(997), 0.4)
place(sfx, low_hit(1.8), F(1066), 0.6)                                                      # sting as the music stops
place(sfx, sparkle_s(1.1), F(1092), 0.3); place(sfx, whoosh(0.8), F(1104), 0.4)
place(sfx, chime_end(), F(1136), 0.7)                                                       # last word

# Stems only. Voice is mixed in by mix.py (music + SFX locked to 50 % of the voice level, no ducking).
def save(name, x):
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(name, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
pk = max(np.abs(music).max(), np.abs(sfx).max(), 1e-9)
save("music.wav", music / pk * 0.9); save("sfx.wav", sfx / pk * 0.9)
print("ok stems", N / SR)
