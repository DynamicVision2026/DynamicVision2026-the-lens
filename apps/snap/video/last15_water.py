#!/usr/bin/env python3
"""Marimba-and-water soundtrack + sound effects for the 最後の15分 「水そう」 Short (TankShort.tsx). Original tune, numpy only.

  python3 last15_water.py OUT_DIR
    → OUT_DIR/water_tank.wav   hook 2.8 s · problem 4.6 s · slow way 4.6 s · first move 14 s · why 5.6 s · ending 10.8 s
    → OUT_DIR/sfxw/*.wav       splash, pour, bubble, hit, whoosh, pop, tick, chime, fail, riser
"""
import sys
from pathlib import Path
import numpy as np
from last15_chip import SR, Track, env, hz, kick, noise, tri, write

HOOK, PROB, SLOW, MOVE, WHY, END = 2.8, 4.6, 4.6, 14.0, 5.6, 10.8
BOOKAT = 5.4  # seconds into the ending when the big book lands
T_PROB, T_SLOW = HOOK, HOOK + PROB
T_MOVE = T_SLOW + SLOW
T_WHY = T_MOVE + MOVE
T_END = T_WHY + WHY
TOTAL = T_END + END


def t_(n):
    return np.arange(n) / SR


def pluck(f, dur=0.5, vol=0.2):
    """marimba-like: fundamental + a quick 4th harmonic"""
    n = int(dur * SR); t = t_(n)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 8) + 0.35 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 26)
    return vol * s * env(n, a=0.003, r=0.02)


def bell(f, dur=0.9, vol=0.2):
    n = int(dur * SR); t = t_(n)
    s = np.sin(2 * np.pi * f * t) + 0.45 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 6) + 0.2 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 10)
    return vol * s * np.exp(-t * 4.5) * env(n, a=0.002, r=0.03)


def bass(f, dur=0.3, vol=0.3):
    n = int(dur * SR); t = t_(n)
    return vol * (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t * 5) * env(n, a=0.004, r=0.03)


def shaker(vol=0.05, seed=1):
    x = np.diff(np.random.default_rng(seed).uniform(-1, 1, int(0.05 * SR) + 1))
    return vol * x * np.exp(-t_(len(x)) * 70)


def lowpass(x, k):
    return np.convolve(x, np.ones(k) / k, mode="same")


def resonant(seconds, f0, f1, r=0.985, seed=3):
    """white noise through a moving 2-pole resonator: the sound of something filling up (f0→f1) or draining (f1<f0)"""
    n = int(seconds * SR)
    x = np.random.default_rng(seed).uniform(-1, 1, n)
    f = f0 * (f1 / f0) ** (np.arange(n) / n)
    c = 2 * r * np.cos(2 * np.pi * f / SR)
    y = np.zeros(n); y1 = y2 = 0.0
    for i in range(n):
        v = x[i] + c[i] * y1 - r * r * y2
        y[i] = v; y2 = y1; y1 = v
    return y / np.max(np.abs(y))


def chirp(f0, f1, dur, vol=0.4, decay=18):
    n = int(dur * SR); t = t_(n)
    f = f0 * (f1 / f0) ** (t / dur)
    return vol * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * decay) * env(n, a=0.002, r=0.01)


def bubbles(seconds, count, seed=5, vol=0.4):
    rg = np.random.default_rng(seed)
    out = np.zeros(int(seconds * SR))
    for _ in range(count):
        f0 = rg.uniform(350, 900)
        c = chirp(f0, f0 * rg.uniform(1.5, 2.1), rg.uniform(0.05, 0.09), vol * rg.uniform(0.5, 1))
        i = int(rg.uniform(0, seconds - 0.12) * SR)
        out[i:i + len(c)] += c
    return out


CH = [("C", ["C", "E", "G"]), ("G", ["G", "B", "D"]), ("A", ["A", "C", "E"]), ("F", ["F", "A", "C"])]
LEAD = [["E5", "G5", "C6", "G5", "E6", "C6", "G5", "C6"], ["D5", "G5", "B5", "G5", "D6", "B5", "G5", "B5"],
        ["C5", "E5", "A5", "E5", "C6", "A5", "E5", "A5"], ["F5", "A5", "C6", "A5", "F6", "E6", "D6", "C6"]]


def groove(tr, t0, seconds, bpm=132, vol=1.0, drums=True, start_bar=0):
    e8 = 60 / bpm / 2
    i = 0
    while i * e8 < seconds - 0.05:
        b, k = (i // 8 + start_bar) % 4, i % 8
        t = t0 + i * e8
        root, tones = CH[b]
        tr.add(t, bass(hz(f"{root}{3 if k % 2 else 2}"), e8 * 0.95, 0.3 * vol))
        tr.add(t, pluck(hz(LEAD[b][k]), 0.45, 0.17 * vol))
        if k % 2 == 0:
            tr.add(t, pluck(hz(f"{tones[(k // 2) % 3]}4"), 0.3, 0.07 * vol))
        if drums:
            if k % 4 == 0: tr.add(t, kick(0.4 * vol))
            tr.add(t, shaker((0.07 if k % 2 else 0.04) * vol, 40 + i))
        i += 1


def music():
    tr = Track(TOTAL)
    # hook: a pulse that speeds the heart + a scale that climbs with the water, then a slide down as it drains
    scale = ["C5", "D5", "E5", "G5", "A5", "C6", "D6", "E6", "G6", "A6", "C7", "D7"]
    for i in range(12):
        t = 0.05 + i * 0.135
        tr.add(t, bass(hz("D2"), 0.12, 0.2 + 0.015 * i))
        tr.add(t, pluck(hz(scale[i]), 0.3, 0.1 + 0.008 * i))
    tr.add(1.67, kick(0.7)); tr.add(1.67, bell(hz("D5"), 1.0, 0.12)); tr.add(1.67, bell(hz("A5"), 1.0, 0.1))
    for i, nn in enumerate(["A6", "G6", "E6", "D6", "C6", "A5", "G5", "E5"]):
        tr.add(2.3 + i * 0.055, pluck(hz(nn), 0.2, 0.1))
    # problem: light and curious, C pentatonic
    e8 = 0.25
    mel = ["E5", "G5", "A5", "G5", "E5", "D5", "C5", "D5", "E5", "G5", "C6", "A5", "G5", "E5", "D5", "E5", "C5", None]
    for i, nn in enumerate(mel):
        t = T_PROB + 0.1 + i * e8
        if nn: tr.add(t, pluck(hz(nn), 0.4, 0.14))
        if i % 4 == 0: tr.add(t, bass(hz("C2" if (i // 4) % 2 == 0 else "G2"), 0.4, 0.26))
        if i % 2 == 1: tr.add(t, shaker(0.03, 7 + i))
    # slow way: the same idea in A minor over a ticking clock, thinning out before the stamp
    mel = ["A4", "C5", "E5", "C5", "A4", "B4", "C5", "B4", "A4", "C5", "E5", "D5", "C5", "B4"]
    for i, nn in enumerate(mel):
        t = T_SLOW + 0.1 + i * e8
        tr.add(t, pluck(hz(nn), 0.4, 0.12))
        if i % 4 == 0: tr.add(t, bass(hz("A2" if (i // 4) % 2 == 0 else "E2"), 0.4, 0.24))
        tr.add(t, chirp(1500 if i % 2 == 0 else 1150, 1400 if i % 2 == 0 else 1100, 0.03, 0.05, 60))
    tr.add(T_SLOW + 3.47, bass(hz("A1"), 0.9, 0.3))
    # first move: the bouncy theme; why: the same without drums, softer
    groove(tr, T_MOVE, MOVE - 0.15, 132, 0.9)
    groove(tr, T_WHY + 0.05, WHY - 0.2, 132, 0.5, drums=False)
    # ending: fanfare → pulse + roll → the book theme → held chord
    t0, e = T_END, 0.11
    seq = [("G4", 0), ("C5", 1), ("E5", 2), ("G5", 3), ("C6", 4, 4), ("F5", 8), ("A5", 9), ("C6", 10), ("D6", 11, 3), ("G5", 14), ("B5", 15), ("D6", 16)]
    for it in seq:
        tr.add(t0 + it[1] * e, bell(hz(it[0]), 0.5 if len(it) < 3 else 0.9, 0.2))
        tr.add(t0 + it[1] * e, pluck(hz(it[0]) / 2, 0.4, 0.14))
    for nn in ("G5", "C6", "E6", "G6"):
        tr.add(t0 + 17 * e, bell(hz(nn), 1.3, 0.1))
    tr.add(t0, kick(0.7))
    for i in range(9):
        tr.add(t0 + 1.95 + i * 0.36, bass(hz("C3") if i % 2 == 0 else hz("G2"), 0.3, 0.26))
        tr.add(t0 + 1.95 + i * 0.36, pluck(hz(["E5", "G5", "C6", "G5", "E5", "G5", "C6", "G5", "E5"][i]), 0.3, 0.1))
    for i in range(16):
        tr.add(t0 + BOOKAT - 0.75 + i * 0.045, noise(0.045, 0.04 + 0.01 * i, 60, 300 + i, 2))
    tb = t0 + BOOKAT
    tr.add(tb, kick(0.8)); tr.add(tb, bell(hz("C6"), 1.2, 0.14)); tr.add(tb, bell(hz("G6"), 1.2, 0.1))
    groove(tr, tb, END - BOOKAT - 1.25, 132, 1.0)
    tf = t0 + END - 1.2
    for nn in ("C4", "G4", "C5", "E5", "G5", "C6"):
        tr.add(tf, bell(hz(nn), 1.6, 0.11))
    tr.add(tf, kick(0.6)); tr.add(tf, bass(hz("C2"), 1.2, 0.3))
    return tr.b[: int((TOTAL + 0.3) * SR)]


def sfx(out):
    out.mkdir(parents=True, exist_ok=True)
    pad = lambda s, d=0.6: np.concatenate([s, np.zeros(max(0, int(d * SR) - len(s)))])
    n = int(0.5 * SR)
    sp = lowpass(np.random.default_rng(2).uniform(-1, 1, n), 10) * np.exp(-t_(n) * 9) * 1.6
    sp[: int(0.45 * SR)] += bubbles(0.45, 9, 4, 0.3)
    write(out / "splash.wav", pad(sp, 0.7))
    n = int(2.9 * SR)
    pour = resonant(2.9, 320, 1500) * 0.7 + lowpass(np.random.default_rng(8).uniform(-1, 1, n), 24) * 0.9
    pour *= np.minimum(1, t_(n) / 0.06) * np.minimum(1, (2.9 - t_(n)) / 0.25)
    pour += np.concatenate([bubbles(2.6, 22, 6, 0.16), np.zeros(n - int(2.6 * SR))])
    write(out / "pour.wav", pour, peak=0.7)
    write(out / "bubble.wav", pad(bubbles(0.7, 12, 9, 0.5), 0.8))
    hit = np.zeros(int(0.3 * SR)); k = kick(0.9); hit[: len(k)] += k
    hit += lowpass(np.random.default_rng(3).uniform(-1, 1, len(hit)), 14) * np.exp(-t_(len(hit)) * 22) * 0.9
    write(out / "hit.wav", pad(hit))
    n = int(0.36 * SR)
    write(out / "whoosh.wav", pad(resonant(0.36, 1800, 380, 0.9, 5) * np.sin(np.linspace(0, np.pi, n)) ** 2))
    write(out / "pop.wav", pad(chirp(480, 1500, 0.07, 0.8, 22)))
    write(out / "tick.wav", pad(chirp(1250, 1150, 0.05, 0.7, 50)))
    ch = np.zeros(int(0.9 * SR)); a, b = bell(hz("E6"), 0.5, 0.5), bell(hz("A6"), 0.8, 0.5)
    ch[: len(a)] += a; i = int(0.09 * SR); ch[i:i + len(b)] += b
    write(out / "chime.wav", ch)
    fl = []
    for nn, d in (("D4", 0.3), ("C#4", 0.3), ("C4", 0.3), ("B3", 0.8)):
        n = int(d * SR); t = t_(n)
        f = hz(nn) * (1 - (0.06 * t / d if d > 0.5 else 0)) * (1 + 0.012 * np.sin(2 * np.pi * 6 * t))
        ph = np.cumsum(f) / SR
        fl.append((2 * np.abs(2 * (ph % 1.0) - 1) - 1) * env(n, a=0.02, r=0.08, decay=1.5 if d > 0.5 else 0.5))
    write(out / "fail.wav", lowpass(np.concatenate(fl), 6), peak=0.7)
    n = int(0.8 * SR); t = t_(n)
    write(out / "riser.wav", pad(np.sin(2 * np.pi * np.cumsum(300 * 2 ** (t / 0.8 * 2.6)) / SR) * np.linspace(0.15, 1, n) * 0.6 + resonant(0.8, 500, 3000, 0.95, 11) * np.linspace(0, 0.5, n), 1.0))


if __name__ == "__main__":
    out = Path(sys.argv[1])
    write(out / "water_tank.wav", music())
    sfx(out / "sfxw")
    print("water_tank", round(TOTAL, 2), "s")
