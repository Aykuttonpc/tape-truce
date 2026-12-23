"""Music and effects of the game; everything is synthesized here, no outside recordings.
Usage: python3 scripts/sounds.py [music|effects]"""
import os
import sys

import numpy as np

import studio as S
from studio import SR, Song, clock, edges, effect, glide, hiss, layer, polish, voice

RATE = 24000
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "sounds")
LADDER = [60, 62, 64, 67, 69, 72, 74, 76]


def notes(inst, *list_):
    return [(at, inst(n, long), g) for at, n, long, g in list_]


def slide(points, length, shape=(1,), decay=0.):
    return edges(voice(glide(points, length), shape) * np.exp(-decay * clock(length)), .008, .05)


def shake(x, rate, depth=.4):
    return x * (1 + depth * np.sin(S.TAU * rate * np.arange(len(x)) / SR))


def say(points, length, low, high, rough=0.):
    """A cartoon voice: a buzzing throat through one wide mouth."""
    x = S.filt(slide(points, length, (1, .9, .8, .6, .5, .4, .3, .2)), low, high)
    return shake(x, rough, .5) if rough else x


def quarrel():
    """Two roommates argue over a stubborn bass: the reed nags, the muted horn talks back, then both shout at once."""
    s = Song(112, 64, swing=.58)
    roots = [41, 41, 46, 41, 41, 41, 48, 41, 46, 46, 41, 38, 43, 48, 41, 48]
    nag = [[(0, 77), (.5, 77), (1, 80), (1.5, 77)], [(0, 77), (.5, 77), (1, 84), (1.5, 82)], [(0, 82), (.5, 80), (1, 82), (1.5, 74)], [(0, 77), (.5, 75), (1, 72), (1.5, 77)]]
    back = [[(2, 65), (2.5, 68), (3, 65)], [(2, 72), (2.5, 70), (3, 65), (3.5, 63)], [(2, 70), (2.5, 74), (3, 70)], [(2, 63), (2.5, 60), (3, 65)]]
    truce = [[(0, 82), (1, 86), (2, 84), (3, 82)], [(0, 80), (1.5, 82), (2, 77)], [(0, 81), (1, 84), (2, 81), (3, 77)], [(0, 78), (1, 81), (2, 74)],
             [(0, 79), (1, 82), (2, 86), (3, 82)], [(0, 84), (.5, 82), (1, 79), (2, 76), (3, 79)], [(0, 77), (.5, 81), (1, 84), (2, 89)], [(1, 88), (1.5, 87), (2, 86), (2.5, 85), (3, 84)]]
    for bar, root in enumerate(roots):
        at, low = bar * 4, root - 12 if root > 43 else root
        for beat, up in ((0, 0), (1, 7), (1.5, 9), (2, 10), (3, 7), (3.5, 3)):
            s.add("bass", S.finger(low + up, .32), at + beat, 1 if beat % 2 == 0 else .8)
        for beat in range(4):
            s.add("drums", S.kick(.18, 55, 95) if beat % 2 == 0 else S.snare(), at + beat, .8, 0)
            s.add("tops", S.shaker(), at + beat, .5, .3)
            s.add("tops", S.shaker(), at + beat + .5, .8, .3)
            s.add("tops", S.block(79 if beat % 2 else 74, .05), at + beat + .5, .35 if bar % 2 else 0, -.4)
        for beat in (1, 2.5, 3):
            s.chord("chords", S.clav, [root + 19, root + 22, root + 28], at + beat, .16, 1, .25, .006, .3)
        if bar < 8:
            for beat, n in nag[bar % 4]:
                s.add("pam", S.reed(n - (0 if bar < 4 else 12), .2), at + beat, 1, -.45)
                if bar > 3:
                    s.add("pam", S.pizz(n, .3), at + beat, .8, -.3)
            for beat, n in back[bar % 4]:
                s.add("bo", S.plunger(n - 5 + 5, .22), at + beat, 1, .45)
        else:
            for i, (beat, n) in enumerate(truce[bar - 8]):
                s.add("pam", S.reed(n - 12, .36), at + beat, 1, -.3)
                s.add("bo", S.bone(n - 24, .36), at + beat, .8, .3)
                s.add("shine", S.vibes(n, .6), at + beat, .7, 0)
    return s.mix({"drums": (-22, .08, 45, 7500), "tops": (-31, .1, 900, 9000), "bass": (-18, .03, 45, 2200), "chords": (-27, .1, 250, 4200),
                  "pam": (-20, .16, 250, 5200), "bo": (-21, .18, 160, 3800), "shine": (-28, .25, 300, 6500)}, -16, delay={"shine": (.5, .15)})


def rip(length, seed=1, bright=6000):
    """Tape leaving its roll: many tiny snaps that speed up."""
    r, x = np.random.default_rng(seed), hiss(length, 1100, bright, 3)
    bed = np.zeros(len(x))
    for at in np.sort(r.uniform(0, 1, int(length * 150))) ** .8 * (len(x) - 200):
        bed[int(at):int(at) + 90] += np.exp(-np.arange(90) / 22) * r.uniform(.4, 1)
    return x * (.25 + bed)


def grumble(points, length, low, high, seed=0):
    return shake(say(points, length, low, high), 22 + seed * 3, .25)


def sounds():
    out = {f"pull{i + 1}": polish(layer((0, rip(.085, i + 3), 1), (.02, S.pizz(n, .22), .8)), .42, .03) for i, n in enumerate(LADDER)}
    return out | {
        "tap": polish(layer((0, S.block(70, .05), 1), (.012, rip(.05, 20), .4)), .34),
        "back": polish(layer((0, rip(.07, 30, 3500)[::-1], 1), (0, S.block(58, .05), .5)), .32),
        "snip": polish(layer((0, hiss(.03, 2500, 9000, 90), 1), (.055, hiss(.05, 1800, 8000, 70), 1), (.055, S.block(88, .05), .5)), .5),
        "wrong1": polish(layer((0, grumble([(0, 300), (.1, 360), (.3, 190)], .32, 250, 1900), 1), (0, S.tuba(38, .25), .6), (.12, S.tuba(37, .3), .6)), .55, .05),
        "wrong2": polish(layer((0, grumble([(0, 170), (.12, 220), (.34, 120)], .36, 160, 1300, 1), 1), (0, S.tuba(37, .25), .6), (.12, S.tuba(36, .3), .6)), .55, .05),
        "paint": polish(layer((0, slide([(0, 220), (.4, 900)], .42, (1, .3), 3), .4), (0, hiss(.42, 500, 5000, 4), .4), *notes(S.marimba, *[(i * .05, n, .3, .8) for i, n in enumerate((65, 69, 72, 77, 81, 84))])), .6, .12),
        "star": polish(layer(*notes(S.glock, (0, 89, .5, .9), (.05, 96, .5, .7)), (0, S.pizz(77, .3), .6)), .45, .14),
        "hmph1": polish(layer((0, say([(0, 420), (.08, 520), (.2, 300)], .22, 350, 2400), 1), (.12, hiss(.12, 700, 3000, 18), .3)), .4, .04),
        "hmph2": polish(layer((0, say([(0, 190), (.08, 230), (.22, 130)], .24, 180, 1500), 1), (.13, hiss(.12, 500, 2400, 18), .3)), .4, .04),
        "hint": polish(layer(*notes(S.vibes, (0, 77, .4, .8), (.1, 81, .4, .8), (.2, 84, .6, .9))), .4, .15),
        "buy": polish(layer((0, rip(.2, 40), .7), *notes(S.keys, (.16, 77, .2, .8), (.25, 81, .2, .8), (.34, 84, .2, .8), (.43, 89, .6, 1)), (.43, S.clap(), .5)), .55, .12),
        "start": polish(layer((0, rip(.16, 41), 1), (.15, S.kick(.12, 80, 140), .8), (.15, S.block(72, .06), .6)), .5),
        "day": polish(layer(*notes(S.bone, *[(i * .11, n, .2, .8) for i, n in enumerate((65, 69, 72))], (.33, 77, .7, 1)), *notes(S.reed, (.33, 81, .7, .7)), (.33, S.crash(1.), .35), (.33, S.kick(), .7), (.33, S.clap(), .5)), .75, .14),
    }


def main(what):
    os.makedirs(OUT, exist_ok=True)
    if what != "effects":
        # AAC adds silence at the seams, so the loop stays as WAV and only effects are packed.
        S.write(os.path.join(OUT, "music.wav"), quarrel(), RATE)
    if what != "music":
        for name, x in sounds().items():
            effect(OUT, name, x)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "all")
