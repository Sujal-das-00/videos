"""SFX library (layered synthesis with transients, bodies and room/plate/hall reverb) + the stem writer."""
import os
import numpy as np
from dsp import SR, tt, secs, lp, hp, bp, shelf, ad, fade, sat, noise, norm, Bus, master, midi_hz, write_wav, vdelay
import music as M


class Foley:
    """SFX placed on a stereo bus. Every method takes a start time in seconds; `g` is a relative gain (about 0.3-1.0)."""

    def __init__(self, seed=2):
        self.rng = np.random.default_rng(seed); self.bus = None; self.items = []

    # -- collecting cues, rendering at the end (so duration is known) --
    def _q(self, sig, t0, g, pan=0.0, send=None): self.items.append((sig, t0, g, pan, send or {}))

    def render(self, duration):
        bus = Bus(secs(duration + 3.0))
        for sig, t0, g, pan, send in self.items: bus.add(sig, t0, g, pan, send)
        return bus.render()[:, : secs(duration)]

    # ---------------- movement ----------------
    def steps(self, t0, dur, rate=0.28, g=0.5, pan=0.0, hard=0.6, jitter=0.02):
        """Shoe-on-pavement footsteps: low heel thud + a short high click. Alternates pitch/pan, velocity jitter."""
        r = self.rng; k = 0; t = t0
        while t < t0 + dur - 0.04:
            n = secs(0.16); tm = tt(n); side = -1 if k % 2 else 1
            thud = np.sin(2 * np.pi * (85 + 12 * side) * tm * (1 + 0.5 * np.exp(-tm / 0.02))) * np.exp(-tm / 0.05)
            body = lp(noise(n, r), 700, 2) * np.exp(-tm / 0.035) * 0.8
            click = hp(lp(noise(n, r), 5500, 2), 1800, 2) * np.exp(-tm / 0.008) * hard
            self._q(fade(norm(thud + body + click)), t + r.uniform(-jitter, jitter), g * r.uniform(0.75, 1.1), pan + 0.12 * side, {"room": 0.18}); t += rate * r.uniform(0.96, 1.04); k += 1

    def whoosh(self, t0, d=0.6, g=0.5, pan_from=-0.6, pan_to=0.6, bright=1.0):
        r = self.rng; n = secs(d); t = tt(n); u = t / d; nz = noise(n, r); out = np.zeros(n); seg = 28
        for k in range(seg):
            a, b = int(k * n / seg), int((k + 1) * n / seg); fc = (500 + 3200 * bright * np.sin(np.pi * (k + 0.5) / seg)) ; out[a:b] = bp(nz, fc * 0.55, fc * 1.5, 2)[a:b]
        out *= np.sin(np.pi * u) ** 2.2; out += 0.35 * lp(noise(n, r), 220, 2) * np.sin(np.pi * u) ** 3
        sig = fade(norm(out), 0.01, 0.05)
        L = sig * np.linspace(1 - (pan_to - pan_from) / 2 * 0 + 0, 1, n)
        th = (np.linspace(pan_from, pan_to, n) + 1) * np.pi / 4
        self._q(np.stack([sig * np.cos(th) * np.sqrt(2), sig * np.sin(th) * np.sqrt(2)]), t0, g, 0.0, {"hall": 0.12, "room": 0.1})

    def swish(self, t0, d=0.22, g=0.3, pan=0.0):
        r = self.rng; n = secs(d); t = tt(n); y = bp(noise(n, r), 1200, 4800, 2) * np.sin(np.pi * t / d) ** 1.6
        self._q(fade(norm(y)), t0, g, pan, {"room": 0.12})

    def cloth(self, t0, d=0.35, g=0.25, pan=0.0):
        r = self.rng; n = secs(d); t = tt(n); y = lp(noise(n, r), 2600, 2) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t)) * np.sin(np.pi * t / d)
        self._q(fade(norm(y)), t0, g, pan)

    # ---------------- paper, money, desk ----------------
    def paper(self, t0, d=0.3, g=0.4, pan=0.0):
        """Crinkle: sparse random clicks through a band-pass + soft air."""
        r = self.rng; n = secs(d); t = tt(n); imp = (r.random(n) < 0.0045).astype(float) * r.uniform(0.3, 1, n)
        y = bp(imp + 0.05 * noise(n, r), 2200, 9000, 2) * np.exp(-t / (d * 0.55)); self._q(fade(norm(y)), t0, g, pan, {"room": 0.12})

    def coin(self, t0, f=2500, g=0.5, pan=0.0, d=0.55):
        n = secs(d); t = tt(n); y = np.zeros(n)
        for ratio, a, tau in [(1, 1, 0.28), (2.76, 0.55, 0.16), (5.4, 0.3, 0.08), (7.1, 0.16, 0.05)]:
            y += a * np.sin(2 * np.pi * f * ratio * t + ratio) * np.exp(-t / tau)
        y += hp(noise(n, self.rng), 6000, 2) * np.exp(-t / 0.004) * 0.6
        self._q(fade(norm(y)), t0, g, pan, {"room": 0.2, "plate": 0.12})

    def coins(self, t0, n=3, gap=0.07, g=0.5, base=2400):
        for k in range(n): self.coin(t0 + k * gap * self.rng.uniform(0.8, 1.3), base * self.rng.choice([1.0, 1.12, 1.26, 0.9]), g * self.rng.uniform(0.7, 1), self.rng.uniform(-0.3, 0.3))

    def register(self, t0, g=0.6):
        """Cash register 'ka-ching': mechanical clack + drawer + bright bell."""
        r = self.rng; n = secs(0.12); tm = tt(n)
        clack = bp(noise(n, r), 600, 3500, 2) * np.exp(-tm / 0.02) + 0.5 * np.sin(2 * np.pi * 220 * tm) * np.exp(-tm / 0.03)
        self._q(fade(norm(clack)), t0, g * 0.8, 0.0, {"room": 0.15}); self.coin(t0 + 0.05, 3100, g, 0.0, 1.0); self.coin(t0 + 0.09, 4200, g * 0.6, 0.1, 0.9)

    def pen(self, t0, d=0.5, g=0.25):
        r = self.rng; n = secs(d); t = tt(n); y = bp(noise(n, r), 2500, 7000, 2) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7 * t))) * np.sin(np.pi * t / d)
        self._q(fade(norm(y)), t0, g, 0.2)

    def stamp(self, t0, g=0.7):
        r = self.rng; n = secs(0.25); t = tt(n); y = np.sin(2 * np.pi * 95 * t) * np.exp(-t / 0.05) + lp(noise(n, r), 1500, 2) * np.exp(-t / 0.03) * 0.8
        self._q(fade(norm(y)), t0, g, 0.0, {"room": 0.2})

    def shutter(self, t0, g=0.5):
        for dt in (0, 0.07):
            n = secs(0.03); t = tt(n); self._q(norm(hp(noise(n, self.rng), 1800, 2) * np.exp(-t / 0.006)), t0 + dt, g, 0.1)

    # ---------------- impacts, doors, vehicles ----------------
    def thunk(self, t0, f=80, g=0.7, d=0.3):
        r = self.rng; n = secs(d); t = tt(n)
        y = np.sin(2 * np.pi * f * t * (1 + 0.5 * np.exp(-t / 0.03))) * np.exp(-t / 0.08) + lp(noise(n, r), 1200, 2) * np.exp(-t / 0.03) * 0.7
        self._q(fade(norm(sat(y, 1.3))), t0, g, 0.0, {"room": 0.25})

    def boom(self, t0, g=0.8, d=1.8): self._q(M.impact(d, 1.0, self.rng), t0, g, 0.0, {"hall": 0.45})

    def sting(self, t0, g=0.7):
        """Low hit with a bright metallic edge, for the twist line."""
        self._q(M.impact(2.2, 1.0, self.rng), t0, g, 0.0, {"hall": 0.6}); self.coin(t0, 1800, g * 0.5, 0.0, 1.2)

    def hiss(self, t0, d=0.4, g=0.4):
        n = secs(d); t = tt(n); y = hp(noise(n, self.rng), 2800, 2) * np.exp(-t / (d * 0.35)); self._q(fade(norm(y)), t0, g, 0.0, {"room": 0.1})

    def slide(self, t0, d=0.4, g=0.35, pan=0.0):
        """Sliding door / drawer rattle."""
        r = self.rng; n = secs(d); t = tt(n); y = bp(noise(n, r), 300, 3000, 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 22 * t)) * np.sin(np.pi * t / d) ** 0.8
        self._q(fade(norm(y)), t0, g, pan, {"room": 0.2})

    def engine_idle(self, t0, d, g=0.25):
        n = secs(d); t = tt(n); y = (np.sin(2 * np.pi * 34 * t) + 0.5 * np.sin(2 * np.pi * 68 * t + 1) + 0.25 * np.sin(2 * np.pi * 102 * t)) * (0.75 + 0.25 * np.sin(2 * np.pi * 11 * t))
        y = lp(y + 0.06 * noise(n, self.rng), 280, 2); self._q(fade(norm(y), 0.3, 0.3), t0, g, 0.0)


    # ---------------- water, wood, weather ----------------
    def splash(self, t0, g=0.5, size=1.0):
        r = self.rng; n = secs(0.5 * size); t = tt(n)
        y = hp(lp(noise(n, r), 7000, 2), 600, 2) * np.exp(-t / (0.12 * size)) + 0.8 * lp(noise(n, r), 500, 2) * np.exp(-t / (0.2 * size))
        self._q(fade(norm(y), 0.002, 0.08), t0, g, r.uniform(-0.3, 0.3), {"room": 0.25, "hall": 0.1})

    def lap(self, t0, d, g=0.12, rate=0.7):
        """Gentle water lapping against a hull: slow swells of band-passed noise."""
        r = self.rng; n = secs(d); t = tt(n); y = bp(noise(n, r), 250, 2400, 2) * (0.35 + 0.65 * np.maximum(0, np.sin(2 * np.pi * rate * t + 1)) ** 2)
        self._q(fade(norm(y), 0.5, 0.5), t0, g, 0.0, {"room": 0.12})

    def creak(self, t0, d=0.5, g=0.3, f0=210):
        n = secs(d); t = tt(n); f = f0 * (1 + 0.25 * np.sin(np.pi * t / d) + 0.05 * np.sin(2 * np.pi * 23 * t))
        y = np.sin(2 * np.pi * np.cumsum(f) / SR); y = y + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR); y = bp(y + 0.15 * noise(n, self.rng), 300, 2600, 2) * np.sin(np.pi * t / d) ** 0.7
        self._q(fade(norm(y)), t0, g, 0.0, {"room": 0.2})

    def chain(self, t0, d=1.5, g=0.4, rate=0.18):
        """Chain links pulled along stone: metallic ticks with a dull rattle."""
        r = self.rng; t = t0
        while t < t0 + d:
            self.coin(t, 900 * r.choice([1.0, 1.18, 0.85]), g * r.uniform(0.6, 1.0), r.uniform(-0.2, 0.2), 0.3); self.thunk(t + 0.01, 160, g * 0.3, 0.1); t += rate * r.uniform(0.7, 1.3)

    def thunder(self, t0, g=0.7, d=3.0):
        r = self.rng; n = secs(d); t = tt(n); y = lp(noise(n, r), 220, 2) * (np.exp(-t / 1.4) * np.minimum(1, t / 0.15)) * (1 + 0.5 * np.sin(2 * np.pi * 7 * t) * np.exp(-t / 1.0)); self._q(fade(norm(y)), t0, g, 0.0, {"hall": 0.5})

    # ---------------- musical effects ----------------
    def bell(self, t0, f=392, g=0.5, d=2.4, pan=0.0): self._q(M.bell(f, d, 1.0), t0, g, pan, {"hall": 0.5, "plate": 0.2})

    def sparkle(self, t0, g=0.4, n=6, span=0.5, base=2200):
        for k in range(n):
            f = base * self.rng.choice([1, 1.25, 1.5, 1.88, 2.25, 2.5]); dt = k * span / n * self.rng.uniform(0.7, 1.3)
            self._q(M.bell(f, 0.9, 1.0), t0 + dt, g * (0.5 + 0.5 * self.rng.random()), self.rng.uniform(-0.7, 0.7), {"plate": 0.35, "hall": 0.2})

    def pop(self, t0, f0=520, g=0.5, d=0.18):
        n = secs(d); t = tt(n); y = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 2.0 * np.exp(-t / 0.03))) / SR) * np.exp(-t / 0.05); self._q(fade(norm(y)), t0, g, 0.0, {"room": 0.12})

    def boing(self, t0, g=0.45, d=0.55):
        n = secs(d); t = tt(n); f = 300 * (1 + 0.6 * np.exp(-t / 0.15) * np.sin(2 * np.pi * 14 * t * np.exp(-t / 0.4)))
        y = (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.exp(-t / 0.25); self._q(fade(norm(y)), t0, g, 0.0, {"room": 0.15})

    def riser(self, t0, d=1.5, g=0.35): self._q(M.riser(d, self.rng), t0, g, 0.0, {"hall": 0.2})

    def chime(self, t0, g=0.6, d=2.8):
        """Soft finishing chime: major triad of bells with a long tail."""
        for k, f in enumerate([1174.7, 1480.0, 1760.0, 2349.3]): self._q(M.bell(f, d, 1.0), t0 + 0.02 * k, g * (1 - 0.12 * k), (-0.3, 0.3, -0.15, 0.2)[k], {"hall": 0.6, "plate": 0.25})

    # ---------------- beds (very quiet, keep the picture alive) ----------------
    def air(self, t0, d, g=0.06, kind="street"):
        r = self.rng; n = secs(d); t = tt(n)
        if kind == "street": y = lp(noise(n, r), 900, 2) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.13 * t))
        elif kind == "night": y = lp(noise(n, r), 600, 2) * 0.6 + sum((bp(noise(n, r), 4300, 4900, 2) * np.maximum(0, np.sin(2 * np.pi * (3.1 + 0.3 * i) * t)) ** 6 * 0.25) for i in range(3))
        elif kind == "wind": y = bp(noise(n, r), 150, 900, 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.2 * t + 1))
        else: y = lp(noise(n, r), 400, 2)
        self._q(fade(norm(y), 0.8, 0.8), t0, g, 0.0, {"room": 0.1})


def stats(name, x2, voice_ref=None):
    m = x2.mean(0); rms = np.sqrt(np.mean(m ** 2)); pk = np.max(np.abs(x2)); spec = np.abs(np.fft.rfft(m)); f = np.fft.rfftfreq(len(m), 1 / SR)
    cen = (spec * f).sum() / (spec.sum() + 1e-12); low = spec[f < 150].sum() / spec.sum() * 100; hi = spec[f > 6000].sum() / spec.sum() * 100
    print(f"  {name:6s} peak {20*np.log10(pk+1e-12):6.1f} dBFS · RMS {20*np.log10(rms+1e-12):6.1f} dB · crest {20*np.log10(pk/(rms+1e-12)):4.1f} dB · centroid {cen:5.0f} Hz · <150 Hz {low:4.1f}% · >6 kHz {hi:4.1f}%")


def render_stems(out_dir, duration, score, fx):
    """Writes music.wav and sfx.wav (stereo, 48 kHz, 16-bit) into out_dir. mix.py then sets their levels against the voice."""
    mus = M.master_music(score.render(duration)); sfx = master(fx.render(duration), ceiling_db=-1.5, lowpass=11000, air_db=-2.0)      # soft top end: nothing sparkly or harsh
    write_wav(os.path.join(out_dir, "music.wav"), mus); write_wav(os.path.join(out_dir, "sfx.wav"), sfx)
    print(f"stems written to {out_dir}  ({duration:.2f} s)"); stats("music", mus); stats("sfx", sfx)
    return mus, sfx
