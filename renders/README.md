# The site's 3D pictures

**The site no longer uses any of these pictures.** The vision's people and shelter were on About until
31 Dec 2026, when the Sagework logo writing itself took their place, and the SAGE Triad's tree on Home and Our
Approach until the same day. They are not photos or AI images: these scripts build each scene and draw it on the
graphics card, in a hidden Chrome. `install.py` puts a picture in `frontend/src/assets/plants`, which would have
to be made again. Nothing here runs on the site or is needed to build it.

## The people

The vision's people are six models from Microsoft's
[Rocketbox library](https://github.com/microsoft/Microsoft-Rocketbox), under the MIT licence. They are
too large for the project (364 MB), so `renders/models` is left out of Git. To get them and pose them:

```powershell
python renders/people.py
```

```powershell
node renders/host.mjs pose.html 100
```

Everyone's feet are put on the floor first and the knees bend to suit: `feet` in `real.js` says where each
one stands. Pose them again after changing a pose or who plays whom (`real.js`). Without the models, simple drawn
figures stand in for them (`figures.js`).

## Changing a picture

You need Node, Chrome, a graphics card, and Pillow for the last step (`pip install Pillow`). From the
top folder:

1. Change the scene (below), and look at it quickly. The picture goes to `renders/out`.

   ```powershell
   node renders/host.mjs "look.html?s=vision&w=1200&spp=12"
   ```

   `s` is `vision` or `triad`, or `visiontall` or `triadtall` for phones. `t=0.4` shows that moment of
   the film, from 0 to 1. `x0`, `x1`, `y0` and `y1` show part of it, in the scene's own units.

2. Draw it at full quality: the stills, and the films of it growing. Each takes a while.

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
| `shelter.js` | The vision: the people, the shelter, the planting and the tree, where each is and when it grows. Start here |
| `real.js`, `pose.html`, `people.py` | The people: who plays whom, putting them into their poses, and getting the models |
| `figures.js` | The poses, and the drawn figures that stand in for the models |
| `stages.js` | How a fruit tree is drawn; and an earlier vision, a tree's stages of growth: `s=stages` or `stagestall` |
| `triadground.js` | The triad's tree, and the soil and roots both pictures share |
| `wood.js` | How a tree finds its shape: branches and roots, bark, leaves, crowns |
| `ground.js`, `plants.js`, `care.js` | The seed, sprout and seedling; apples; what only earlier visions used |
| `cast.js`, `people.js`, `body.js` | A body from a pose, which the people use too; and an earlier vision, people growing from the soil: `s=people` or `peopletall` |
| `scenes.js` | Each picture by name: its size and camera |
| `mesh.js`, `render.js`, `trace.wgsl` | Shapes, the renderer, and its light and materials |
| `look.html`, `still.html`, `film.html`, `encode.html`, `masks.html`, `leaves.html` | The pages that draw |
| `host.mjs`, `make.mjs`, `install.py` | The three commands above |

If the vision changes size, change its shape in the page too: `VisionSection.tsx`.
