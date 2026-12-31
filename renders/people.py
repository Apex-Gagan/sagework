"""
Gets the vision's people ready for real.js: downloads them if they are not here yet, and turns their
pictures into ones the renderer reads.

    python renders/people.py

They are six models from Microsoft's Rocketbox library, https://github.com/microsoft/Microsoft-Rocketbox,
under the MIT licence: 34 files, 364 MB, kept in renders/models, which Git leaves out. Then pose them:

    node renders/host.mjs pose.html 100

Needs Pillow (pip install Pillow).
"""

import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageChops

HERE = Path(__file__).resolve().parent / 'models'
SOURCE = 'https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/'
# where each is in the library, what its pictures are called, and whether its hair has strands of its own
PEOPLE = {
    'Female_Adult_05': ('Adults', 'f005', True),
    'Female_Adult_08': ('Adults', 'f008', True),
    'Female_Adult_09': ('Adults', 'f009', True),
    'Male_Adult_03': ('Adults', 'm004', True),
    'Male_Adult_17': ('Adults', 'm022', False),
    'Male_Child_01': ('Children', 'cm001', False),
}
# strong blues that would stand out from Sagework's colours: the hue they become, and how strong it is
RECOLOUR = {'Male_Adult_17': (82, 0.72, 0.92), 'Male_Child_01': (41, 0.86, 1.25)}


def files():
    yield 'LICENSE.md', HERE / 'LICENSE.md'
    for name, (group, code, strands) in PEOPLE.items():
        folder = f'Assets/Avatars/{group}/{name}'
        yield f'{folder}/Export/{name}.fbx', HERE / name / f'{name}.fbx'
        for part in ['body_color', 'body_normal', 'head_color', 'head_normal'] + ['opacity_color'] * strands:
            yield f'{folder}/Textures/{code}_{part}.tga', HERE / name / f'{code}_{part}.tga'


def fetch(job):
    address, to = job
    if to.exists():
        return
    to.parent.mkdir(parents=True, exist_ok=True)
    part = to.with_name(to.name + '.part')
    with urllib.request.urlopen(SOURCE + address, timeout=60) as answer, open(part, 'wb') as file:
        size = int(answer.headers['Content-Length'] or 0)
        while block := answer.read(1 << 20):
            file.write(block)
    if size and part.stat().st_size != size:
        raise OSError(f'{address} did not arrive whole')
    part.replace(to)


def recolour(image, hue, strength, light):
    """Blue cloth in another colour. Jeans, which are far paler, are left as they are."""
    rgb, alpha = image.convert('RGB'), image.getchannel('A')
    h, s, v = rgb.convert('HSV').split()
    fade = lambda value, start, over: round(255 * min(1, max(0, (value - start) / over)))
    blue = h.point([fade(40 - abs(n / 255 * 360 - 212), 0, 14) for n in range(256)])
    strong = s.point([fade(n / 255, 0.52, 0.14) for n in range(256)])
    changed = Image.merge('HSV', [
        h.point([round(hue / 360 * 255)] * 256),
        s.point([min(255, round(n * strength)) for n in range(256)]),
        v.point([min(255, round(n * light)) for n in range(256)]),
    ]).convert('RGB')
    result = Image.composite(changed, rgb, ImageChops.multiply(blue, strong))
    result.putalpha(alpha)
    return result


if __name__ == '__main__':
    with ThreadPoolExecutor(6) as pool:
        list(pool.map(fetch, files()))
    for name, (_, code, _) in PEOPLE.items():
        for picture in (HERE / name).glob(f'{code}_*_color.tga'):
            kind = picture.stem.split('_')[1]
            image = Image.open(picture).convert('RGBA').resize((1024, 1024), Image.LANCZOS)
            if kind == 'body' and name in RECOLOUR:
                image = recolour(image, *RECOLOUR[name])
            image.save(HERE / name / f'{kind}.png')
        print(name, 'ready')
