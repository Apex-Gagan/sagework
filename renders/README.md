# The site's 3D pictures

The people growing from the soil on About (Vision & Philosophy), and the SAGE Triad's tree on Home and
Our Approach. They are not photos or AI images: these scripts build each scene and draw it on the
graphics card, in a hidden Chrome. The site only uses what they draw, which is in
`frontend/src/assets/plants`. Nothing here runs on the site or is needed to build it.

## Changing a picture

You need Node, Chrome, a graphics card, and Pillow for the last step (`pip install Pillow`). From the
top folder:

1. Change the scene (below), and look at it quickly. The picture goes to `renders/out`.

   ```powershell
   node renders/host.mjs "look.html?s=vision&w=1200&spp=12"
   ```

   `s` is `vision` or `triad`, or `visiontall` or `triadtall` for phones. `t=0.4` shows that moment of
   the film, from 0 to 1. `x0`, `x1`, `y0` and `y1` show part of it, in the scene's own units.

2. Draw it at full quality: the stills, and the films of it growing. The vision takes about 15 minutes.

   ```powershell
   node renders/make.mjs vision
   ```

3. Put it in the site, then build the site as usual.

   ```powershell
   python renders/install.py vision
   ```

`triad` and `leaves` (the small leaves beside the three domains) work the same way.

If Chrome is not in its usual place, set `CHROME` to its path. If a picture is given up on, the graphics
card was busy: try again, or add a longer limit in seconds after the page, as in
`node renders/host.mjs "look.html?s=vision&w=1200&spp=12" 180`.

## What is where

| File | What it holds |
| --- | --- |
| `cast.js` | The vision's cast: who stands where, their pose and size, and when each grows. Start here |
| `people.js` | How a person grows; the circle and square, the vine, caterpillar, chrysalis and butterflies |
| `body.js` | A body from a pose: skeleton, skin, strands of root, leaves |
| `ground.js`, `plants.js`, `care.js` | Soil, roots, seedlings and trees; the watering can, basket and apples of the earlier vision |
| `triadground.js` | The triad's tree and its soil |
| `scenes.js` | Each picture by name: its size and camera |
| `mesh.js`, `render.js`, `trace.wgsl` | Shapes, the renderer, and its light and materials |
| `look.html`, `still.html`, `film.html`, `encode.html`, `masks.html`, `leaves.html` | The pages that draw |
| `host.mjs`, `make.mjs`, `install.py` | The three commands above |

If a picture changes size, change its shape in the page too: `VisionSection.tsx`, or `sage-triad.css`.
