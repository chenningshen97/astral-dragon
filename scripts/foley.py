"""Build the original impact bank for js/audio.js. Python standard library only."""
from math import exp, pi, sin, tanh
from pathlib import Path
from random import Random
import struct
import wave

RATE = 24000
# Equal half-second slots. Each mode is frequency in Hz, relative amplitude and decay time.
MATERIALS = [
    [(96, .67, .08), (293, .41, .04), (623, .22, .024)],  # slime
    [(159, .40, .06), (346, .37, .03), (912, .14, .045)],  # feather
    [(554, .41, .12), (1634, .26, .08), (2927, .19, .057), (3837, .14, .037)],  # armor
    [(84, .64, .123), (203, .45, .068), (710, .22, .042), (1379, .14, .09)],  # scales
    [(1448, .31, .17), (1933, .33, .11), (2557, .24, .08), (3479, .14, .06)],  # core
    [(783, .48, .18), (1174, .35, .21), (2353, .26, .135), (4908, .11, .073)],  # parry
    [(57, .82, .13), (116, .49, .084), (288, .24, .052)],  # bass
    [(331, .46, .068), (612, .25, .052), (2163, .21, .08)],  # fracture
]


def render(slot, modes):
    rng = Random(730 + slot)
    low = body = 0
    ring = []
    bend = (.87, .42, .013, .135, .004, .002, 1.2, .18)[slot]
    for i in range(RATE // 2):
        t = i / RATE
        noise = rng.uniform(-1, 1)
        low += .36 * (noise - low)
        body += .08 * (low - body)
        # Pitched shell, short contact snap, and a quieter scraping tail.
        phase = 2 * pi * (t + bend * .021 * (1 - exp(-t / .021)))
        y = sum(amp * sin(freq * phase) * exp(-t / decay) for freq, amp, decay in modes)
        y += .24 * (noise - low) * exp(-t / .008)
        y += (.89 if slot in (1, 3, 7) else .31) * (low - body) * exp(-t / .046)
        if slot in (3, 4, 7):
            for j, delay in enumerate((.013, .036, .064, .098)):
                u = t - delay
                if u > 0:
                    y += .33 * exp(-u / .014) * (low + sin(2*pi*(1284+j*561)*u))
        if i > 1041:
            y += ring[i - 1041] * .125
        ring.append(tanh(y * 1.36) * min(1, t * 2400, (.5 - t) * 36))
    return struct.pack('<%dh' % len(ring), *(round(x * 29500) for x in ring))


if __name__ == '__main__':
    with wave.open(str(Path(__file__).resolve().parents[1] / 'art' / 'impacts.wav'), 'wb') as out:
        out.setparams((1, 2, RATE, 0, 'NONE', 'uncompressed'))
        for idx, spec in enumerate(MATERIALS):
            out.writeframes(render(idx, spec))
