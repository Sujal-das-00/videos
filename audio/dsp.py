"""Core DSP for the sound engine: filters, envelopes, reverb, stereo buses. numpy + scipy only (authoring machine; rendering machines never need this)."""
import numpy as np
from scipy import signal as sg

SR = 48000
midi_hz = lambda m: 440.0 * 2 ** ((np.asarray(m, float) - 69) / 12)


def tt(n): return np.arange(int(n)) / SR


def secs(d): return int(round(d * SR))


# ---------------- filters (zero-phase would smear transients, so these are causal Butterworth) ----------------
def lp(x, fc, order=4): return sg.sosfilt(sg.butter(order, min(fc, SR * 0.45), "lp", fs=SR, output="sos"), x)
def hp(x, fc, order=4): return sg.sosfilt(sg.butter(order, max(fc, 5), "hp", fs=SR, output="sos"), x)
def bp(x, lo, hi, order=3): return sg.sosfilt(sg.butter(order, [max(lo, 5), min(hi, SR * 0.45)], "bp", fs=SR, output="sos"), x)


def shelf(x, fc, gain_db, kind="high"):
    """RBJ shelving filter."""
    A = 10 ** (gain_db / 40); w = 2 * np.pi * fc / SR; cw, sw = np.cos(w), np.sin(w); al = sw / 2 * np.sqrt(2)
    if kind == "high":
        b = [A * ((A + 1) + (A - 1) * cw + 2 * np.sqrt(A) * al), -2 * A * ((A - 1) + (A + 1) * cw), A * ((A + 1) + (A - 1) * cw - 2 * np.sqrt(A) * al)]
        a = [(A + 1) - (A - 1) * cw + 2 * np.sqrt(A) * al, 2 * ((A - 1) - (A + 1) * cw), (A + 1) - (A - 1) * cw - 2 * np.sqrt(A) * al]
    else:
        b = [A * ((A + 1) - (A - 1) * cw + 2 * np.sqrt(A) * al), 2 * A * ((A - 1) - (A + 1) * cw), A * ((A + 1) - (A - 1) * cw - 2 * np.sqrt(A) * al)]
        a = [(A + 1) + (A - 1) * cw + 2 * np.sqrt(A) * al, -2 * ((A - 1) + (A + 1) * cw), (A + 1) + (A - 1) * cw - 2 * np.sqrt(A) * al]
    return sg.lfilter(np.array(b) / a[0], np.array(a) / a[0], x)


def peak_eq(x, fc, gain_db, q=1.0):
    A = 10 ** (gain_db / 40); w = 2 * np.pi * fc / SR; al = np.sin(w) / (2 * q)
    b = [1 + al * A, -2 * np.cos(w), 1 - al * A]; a = [1 + al / A, -2 * np.cos(w), 1 - al / A]
    return sg.lfilter(np.array(b) / a[0], np.array(a) / a[0], x)


# ---------------- envelopes ----------------
def ad(n, attack=0.003, decay=0.2, curve=1.0):
    t = tt(n); a = np.minimum(1, t / max(attack, 1e-4)); return a * np.exp(-t / max(decay, 1e-4)) ** curve


def adsr(n, a=0.01, d=0.1, s=0.7, r=0.1):
    t = tt(n); T = n / SR; e = np.ones(n)
    e *= np.minimum(1, t / max(a, 1e-4)); e *= np.where(t < a + d, 1 - (1 - s) * np.clip((t - a) / max(d, 1e-4), 0, 1), s)
    e *= np.clip((T - t) / max(r, 1e-4), 0, 1); return e


def fade(x, fi=0.002, fo=0.01):
    x = x.copy(); n = len(x); i, o = min(n, secs(fi)), min(n, secs(fo))
    if i: x[:i] *= np.linspace(0, 1, i)
    if o: x[-o:] *= np.linspace(1, 0, o)
    return x


def sat(x, drive=1.5): return np.tanh(x * drive) / np.tanh(drive)


def noise(n, rng): return rng.standard_normal(int(n))


def norm(x, peak=1.0): m = np.max(np.abs(x)) + 1e-12; return x * (peak / m)


# ---------------- time-varying delay (chorus / doppler) ----------------
def vdelay(x, delay_samples):
    """Fractional delay with a per-sample delay curve (linear interpolation)."""
    idx = np.arange(len(x)) - delay_samples
    return np.interp(idx, np.arange(len(x)), x, left=0.0)


def chorus(x, rng, depth_ms=6.0, rate=0.35, voices=2):
    out = x.copy()
    for v in range(voices):
        ph = rng.uniform(0, 6.28); lfo = np.sin(2 * np.pi * rate * (1 + 0.2 * v) * tt(len(x)) + ph)
        out += vdelay(x, (12 + depth_ms * (lfo + 1) / 2 * (v + 1) / voices) * SR / 1000)
    return out / (voices + 1)


# ---------------- reverb: synthetic stereo impulse responses, FFT convolution ----------------
def make_ir(rt60=1.4, predelay=0.012, damp=5500, size=1.0, seed=1, early=6):
    rng = np.random.default_rng(seed); n = secs(rt60 * 1.3 + predelay); t = tt(n)
    ir = np.zeros((2, n))
    for ch in range(2):
        tail = noise(n, rng) * np.exp(-6.91 * t / rt60)            # -60 dB at rt60
        tail = lp(tail, damp, 2) * np.minimum(1, (t - predelay) / 0.04).clip(0)       # soft onset after predelay
        tail = hp(tail, 120, 1)
        # slow high-frequency decay: darker tail over time
        dark = lp(tail, max(damp * 0.35, 900), 2); tail = tail * np.exp(-t / (rt60 * 0.6)) + dark * (1 - np.exp(-t / (rt60 * 0.6)))
        ir[ch] = tail
        for k in range(early):                                      # early reflections
            d = predelay + (0.004 + 0.011 * k + rng.uniform(0, 0.006)) * size; i = secs(d)
            if i < n: ir[ch, i] += (0.9 ** k) * rng.choice([-1, 1]) * 2.2
    ir /= np.sqrt(np.sum(ir ** 2) / 2) + 1e-12
    return ir


def convolve_stereo(x2, ir):
    """x2: (2,N) or (N,) -> (2,N) wet signal."""
    if x2.ndim == 1: x2 = np.stack([x2, x2])
    L = sg.fftconvolve(x2[0], ir[0])[: x2.shape[1]]; R = sg.fftconvolve(x2[1], ir[1])[: x2.shape[1]]
    # cross-feed for width without hollow phase
    return np.stack([L + 0.25 * R, R + 0.25 * L]) / 1.25


class Bus:
    """A stereo mix bus with a dry path and named reverb sends."""
    SENDS = {"room": dict(rt60=0.55, damp=7000, size=0.7, seed=11), "hall": dict(rt60=1.9, damp=4800, size=1.4, seed=12, predelay=0.02), "plate": dict(rt60=1.1, damp=9000, size=0.5, seed=13, predelay=0.006)}

    def __init__(self, n):
        self.n = n; self.dry = np.zeros((2, n)); self.send = {k: np.zeros((2, n)) for k in self.SENDS}

    def add(self, sig, t0, gain=1.0, pan=0.0, send=None):
        """send: dict like {'hall': 0.3, 'room': 0.1} (amount relative to the dry gain)."""
        if np.ndim(sig) == 1: sig = np.stack([sig, sig])
        i = secs(t0)
        if i >= self.n or i + sig.shape[1] <= 0: return
        a = max(0, -i); i = max(0, i); j = min(self.n, i + sig.shape[1] - a); seg = sig[:, a:a + (j - i)]
        th = (pan + 1) * np.pi / 4; g = np.array([[np.cos(th)], [np.sin(th)]]) * np.sqrt(2) * gain     # equal-power pan, centre = 1.0
        self.dry[:, i:j] += seg * g
        for k, amt in (send or {}).items(): self.send[k][:, i:j] += seg * g * amt

    def render(self):
        out = self.dry.copy()
        for k, bus in self.send.items():
            if np.max(np.abs(bus)) > 1e-9: out += convolve_stereo(bus, make_ir(**self.SENDS[k]))
        return out


def master(x2, ceiling_db=-1.0, lowpass=17000, warmth_db=0.0, air_db=0.0):
    """Gentle mastering of a stem: remove DC/sub rumble, tone, peak control (no loudness compression, levels are set later by mix.py)."""
    y = np.stack([hp(c, 28, 2) for c in x2])
    if warmth_db: y = np.stack([shelf(c, 220, warmth_db, "low") for c in y])
    if air_db: y = np.stack([shelf(c, 8500, air_db, "high") for c in y])
    y = np.stack([lp(c, lowpass, 2) for c in y])
    ceil = 10 ** (ceiling_db / 20); pk = np.max(np.abs(y)) + 1e-12
    if pk > ceil:                                              # lookahead-free soft peak shaping: scale down then clip the last few overs smoothly
        y = y * (ceil / pk)
    return y


def write_wav(path, x2):
    import wave
    pcm = (np.clip(x2.T, -1, 1) * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
