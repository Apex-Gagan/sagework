"""
Puts finished pictures and films from renders/out into the site (frontend/src/assets/plants):

    python renders/install.py vision        or triad, or leaves

They replace the ones there. A folder as a second argument gets them instead, to compare first.
Needs Pillow (pip install Pillow).
"""

import shutil
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
OUT = HERE / 'out'
SITE = HERE.parent / 'frontend' / 'src' / 'assets' / 'plants'
DOMAINS = ('sage', 'aqua', 'amber')


def still(source, name, quality, to):
    Image.open(OUT / source).convert('RGB').save(to / name, quality=quality, method=6)


def vision(to):
    still('still-vision.png', 'vision.webp', 80, to)
    still('still-visiontall.png', 'vision-tall.webp', 80, to)
    shutil.copyfile(OUT / 'vision.mp4', to / 'vision.mp4')
    shutil.copyfile(OUT / 'visiontall.mp4', to / 'vision-tall.mp4')
    return ['vision.webp', 'vision-tall.webp', 'vision.mp4', 'vision-tall.mp4']


def triad(to):
    still('still-triad.png', 'triad.webp', 84, to)
    still('still-triadtall.png', 'triad-tall.webp', 84, to)
    shutil.copyfile(OUT / 'triad.mp4', to / 'triad.mp4')
    shutil.copyfile(OUT / 'triadtall.mp4', to / 'triad-tall.mp4')
    # each branch's own area: only how opaque it is counts
    for number, domain in enumerate(DOMAINS):
        area = Image.open(OUT / f'mask-{number}.png').getchannel('A')
        mask = Image.new('RGBA', area.size, (0, 0, 0, 0))
        mask.putalpha(area)
        mask.save(to / f'triad-{domain}.webp', quality=50, alpha_quality=60, method=6)
    return ['triad.webp', 'triad-tall.webp', 'triad.mp4', 'triad-tall.mp4', *(f'triad-{d}.webp' for d in DOMAINS)]


def leaves(to):
    for domain in DOMAINS:
        Image.open(OUT / f'leaf-{domain}.png').save(to / f'leaf-{domain}.webp', quality=86, method=6)
    return [f'leaf-{d}.webp' for d in DOMAINS]


PICTURES = {'vision': vision, 'triad': triad, 'leaves': leaves}

if __name__ == '__main__':
    if len(sys.argv) < 2 or sys.argv[1] not in PICTURES:
        sys.exit(f'Which picture? One of: {", ".join(PICTURES)}')
    target = Path(sys.argv[2]) if len(sys.argv) > 2 else SITE
    target.mkdir(parents=True, exist_ok=True)
    for name in PICTURES[sys.argv[1]](target):
        print(f'{name}: {(target / name).stat().st_size // 1024} KB')
