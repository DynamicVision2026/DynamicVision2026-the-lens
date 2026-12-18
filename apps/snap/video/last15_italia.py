#!/usr/bin/env python3
"""Italian tarantella soundtrack (mandolin, accordion, plucked bass, tambourine) + matching sound effects
for the 最後の15分 「三角ピザ」 ad Short (CornerShort.tsx). Original tune, numpy only.

  python3 last15_italia.py OUT_DIR
    → OUT_DIR/music_pizza.wav   hook 2.8 s · slow way 3.8 s · first move 13.8 s · why 3 s · ending 8 s (books at +3.2 s)
    → OUT_DIR/sfxp/*.wav        tick, hit, pop, chime, whoosh, riser
"""
import sys
from pathlib import Path
import numpy as np
from last15_chip import SR, Track, hz, write

HOOK, T_MOVE, T_WHY, T_END, END, BOOKAT = 2.8, 6.6, 20.4, 23.4, 8.0, 3.2
TOTAL = T_END + END
E8 = 0.12  # one eighth note: 6/8 at a dotted quarter of 0.36 s
BAR = 6 * E8


def t_(n):
    return np.arange(n) / SR


def pluck(f, dur=0.35, vol=0.2, bright=1.0):
    """mandolin-like pluck: decaying harmonics, the high ones dying fast, plus a tiny pick click"""
    n = int(dur * SR); t = t_(n)
    s = np.zeros(n)
    for k in range(1, 9):
        s += (1 / k) ** (1.2 / bright) * np.sin(2 * np.pi * f * k * t * (1 + 0.0007 * k)) * np.exp(-t * (6 + 5 * k))
    s += 0.25 * np.random.default_rng(int(f)).uniform(-1, 1, n) * np.exp(-t * 400)
    return vol * s * np.minimum(1, t / 0.002) * np.minimum(1, (dur - t) / 0.02)


def accordion(freqs, dur, vol=0.07):
    """reedy chord: two slightly detuned saw-like voices per note, soft attack"""
    n = int(dur * SR); t = t_(n)
    s = np.zeros(n)
    for f in freqs:
        for det in (1.0, 1.004):
            ph = (f * det * t) % 1.0
            s += (2 * ph - 1) * 0.6 + np.sin(2 * np.pi * f * det * t) * 0.4
    env = np.minimum(1, t / 0.03) * np.minimum(1, (dur - t) / 0.04)
    s = np.convolve(s, np.ones(6) / 6, mode="same")
    return vol * s / len(freqs) * env


def bass(f, dur=0.3, vol=0.32):
    n = int(dur * SR); t = t_(n)
    return vol * (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 7) * np.minimum(1, t / 0.004)


def tamb(vol=0.06, seed=1, dur=0.08):
    n = int(dur * SR); t = t_(n)
    x = np.random.default_rng(seed).uniform(-1, 1, n)
    x = x - np.convolve(x, np.ones(3) / 3, mode="same")  # bright: keep the highs
    jingle = sum(np.sin(2 * np.pi * f * t) for f in (5200, 6800, 8100)) * 0.15
    return vol * (x + jingle) * np.exp(-t * 45)


def thump(vol=0.5):
    n = int(0.3 * SR); t = t_(n)
    f = 140 * np.exp(-t * 9) + 45
    return vol * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10)


def crash(vol=0.25, dur=1.0, seed=3):
    n = int(dur * SR); t = t_(n)
    x = np.random.default_rng(seed).uniform(-1, 1, n)
    x = x - np.convolve(x, np.ones(4) / 4, mode="same")
    return vol * x * np.exp(-t * 3.5)


# chords: name → (bass note, accordion voicing)
CH = {
    "Am": ("A2", ["A3", "C4", "E4"]), "E7": ("E2", ["G#3", "B3", "D4"]), "Dm": ("D2", ["A3", "D4", "F4"]),
    "A": ("A2", ["A3", "C#4", "E4"]), "D": ("D2", ["A3", "D4", "F#4"]), "E": ("E2", ["G#3", "B3", "E4"]),
}
MINOR = [("Am", ["E5", "A5", "C6", "B5", "A5", "E5"]), ("E7", ["D5", "E5", "G#5", "B5", "G#5", "E5"]),
         ("Am", ["A5", "C6", "E6", "D6", "C6", "B5"]), ("Dm", ["A5", "D6", "F6", "E6", "D6", "C6"]),
         ("E7", ["B5", "G#5", "E5", "G#5", "B5", "D6"]), ("Am", ["C6", "B5", "A5", "E5", "A5", None])]
MAJOR = [("A", ["E5", "A5", "C#6", "B5", "A5", "E5"]), ("D", ["F#5", "A5", "D6", "C#6", "B5", "A5"]),
         ("E", ["G#5", "B5", "E6", "D6", "B5", "G#5"]), ("A", ["A5", "C#6", "E6", "C#6", "A5", None])]


def groove(tr, t0, seconds, bars, mel=1.0, comp=1.0, drums=1.0, tremolo=True):
    """tarantella: bass on beats 1 and 4, accordion 'pah' on 2-3 and 5-6, mandolin melody, tambourine 8ths"""
    i = 0
    while i * E8 < seconds - 0.03:
        b, k = (i // 6) % len(bars), i % 6
        ch, notes = bars[b]
        root, voicing = CH[ch]
        t = t0 + i * E8
        if k in (0, 3) and comp:
            tr.add(t, bass(hz(root) * (1 if k == 0 else 1.5), E8 * 1.6, 0.3 * comp))
        if k in (1, 2, 4, 5) and comp:
            tr.add(t, accordion([hz(n) for n in voicing], E8 * 0.85, 0.075 * comp))
        nn = notes[k]
        if nn and mel:
            tr.add(t, pluck(hz(nn), 0.3, 0.16 * mel))
            if tremolo and k in (2, 5):  # mandolin tremolo on the long-ish notes
                tr.add(t + E8 / 2, pluck(hz(nn), 0.2, 0.1 * mel))
        if drums:
            tr.add(t, tamb((0.09 if k in (0, 3) else 0.045) * drums, 50 + i))
            if k == 0: tr.add(t, thump(0.28 * drums))
        i += 1


def music():
    tr = Track(TOTAL)
    # hook 0–2.8: full tarantella from the first frame, crashes on the three slashes (frames 16, 30, 44)
    groove(tr, 0.0, HOOK - 0.1, MINOR, 1.0, 1.0, 1.0)
    for fr in (16, 30, 44):
        tr.add(fr / 30, crash(0.22, 0.6, fr)); tr.add(fr / 30, thump(0.45))
    tr.add(58 / 30, pluck(hz("E6"), 0.5, 0.18)); tr.add(58 / 30 + 0.06, pluck(hz("A6"), 0.6, 0.18))
    # slow way 2.8–6.6: the tune falls apart — sustained minor chords, a ticking woodblock, a sad slide at the stamp
    t = HOOK
    for ch, d in (("Am", 1.4), ("E7", 1.2)):
        tr.add(t, accordion([hz(n) for n in CH[ch][1]], d, 0.06)); tr.add(t, bass(hz(CH[ch][0]), 0.8, 0.22)); t += d
    for i in range(int((T_MOVE - HOOK - 0.2) / 0.36)):
        tr.add(HOOK + 0.1 + i * 0.36, pluck(1400, 0.05, 0.05, 3))
    stamp = HOOK + 78 / 30
    for i, nn in enumerate(["E5", "D#5", "D5", "C#5"]):
        tr.add(stamp + i * 0.13, accordion([hz(nn), hz(nn) * 0.5], 0.16 if i < 3 else 0.6, 0.08))
    tr.add(stamp, thump(0.5))
    # first move 6.6–20.4: the groove comes back, a touch lighter so the steps read
    groove(tr, T_MOVE, T_WHY - T_MOVE, MINOR, 0.75, 0.9, 0.7)
    # why 20.4–23.4: accordion + bass only, tambourine roll into the reveal
    groove(tr, T_WHY, T_END - T_WHY - 0.5, MINOR[:2], 0.0, 0.8, 0.0)
    for i in range(14):
        tr.add(T_END - 0.6 + i * 0.04, tamb(0.04 + 0.006 * i, 200 + i, 0.05))
    # ending: reveal fanfare (A major), soft strategy pad, then the bright tarantella for the books
    e0 = T_END
    tr.add(e0, crash(0.28, 1.2)); tr.add(e0, thump(0.55))
    for i, nn in enumerate(["A5", "C#6", "E6", "A6"]):
        tr.add(e0 + i * 0.09, pluck(hz(nn), 0.6, 0.2))
    tr.add(e0 + 0.36, accordion([hz(n) for n in ["A3", "C#4", "E4", "A4"]], 0.8, 0.07))
    tr.add(e0 + 1.2, accordion([hz(n) for n in ["D4", "F#4", "A4"]], 1.0, 0.045))
    tr.add(e0 + 2.2, accordion([hz(n) for n in ["E4", "G#4", "B4", "D5"]], 0.9, 0.05))
    for i in range(14):
        tr.add(e0 + BOOKAT - 0.6 + i * 0.04, tamb(0.04 + 0.006 * i, 300 + i, 0.05))
    tb = e0 + BOOKAT
    tr.add(tb, crash(0.25, 1.0)); tr.add(tb, thump(0.5))
    groove(tr, tb, END - BOOKAT - 1.25, MAJOR, 1.0, 1.0, 1.0)
    tf = e0 + END - 1.2
    for nn in ("A4", "C#5", "E5", "A5"):
        tr.add(tf, pluck(hz(nn), 1.3, 0.12))
        for r in range(8):  # final tremolo
            tr.add(tf + 0.06 * (r + 1), pluck(hz(nn), 0.12, 0.05))
    tr.add(tf, accordion([hz(n) for n in ["A3", "C#4", "E4", "A4"]], 1.3, 0.08)); tr.add(tf, bass(hz("A2"), 1.2, 0.35)); tr.add(tf, crash(0.2, 1.2, 9))
    return tr.b[: int((TOTAL + 0.3) * SR)]


def sfx(out):
    out.mkdir(parents=True, exist_ok=True)
    pad = lambda s, d=0.6: np.concatenate([s, np.zeros(max(0, int(d * SR) - len(s)))])
    n = int(0.06 * SR); t = t_(n)
    write(out / "tick.wav", pad(0.6 * np.sin(2 * np.pi * 1750 * t) * np.exp(-t * 70) + 0.2 * np.random.default_rng(1).uniform(-1, 1, n) * np.exp(-t * 200)))
    h = np.zeros(int(0.4 * SR)); th = thump(0.9); h[: len(th)] += th; tb = tamb(0.5, 4, 0.2); h[: len(tb)] += tb
    write(out / "hit.wav", pad(h))
    write(out / "pop.wav", pad(np.concatenate([pluck(hz("E6"), 0.08, 0.6), pluck(hz("A6"), 0.3, 0.6)])))
    c = np.zeros(int(0.9 * SR))
    for i, nn in enumerate(["A5", "C#6", "E6"]):
        p = pluck(hz(nn), 0.7, 0.45, 1.6); j = int(i * 0.07 * SR); c[j:j + len(p)] += p[: len(c) - j]
    write(out / "chime.wav", c)
    n = int(0.34 * SR); x = np.random.default_rng(5).uniform(-1, 1, n)
    k = np.linspace(2, 30, n).astype(int)
    lp = np.array([x[max(0, i - k[i]):i + 1].mean() for i in range(n)])
    write(out / "whoosh.wav", pad(lp * np.sin(np.linspace(0, np.pi, n)) ** 2))
    r = np.zeros(int(0.8 * SR))
    for i in range(18):
        s_ = tamb(0.15 + 0.04 * i, 400 + i, 0.05); j = int(i * 0.042 * SR); r[j:j + len(s_)] += s_
    write(out / "riser.wav", pad(r, 1.0))


if __name__ == "__main__":
    out = Path(sys.argv[1])
    write(out / "music_pizza.wav", music())
    sfx(out / "sfxp")
    print("music_pizza", round(TOTAL, 2), "s")
