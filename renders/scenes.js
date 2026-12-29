import { makeRenderer, develop, onColour, save, log } from './render.js'; import { soil, growing } from './ground.js'; import { WIDE, TALL } from './cast.js'; import { triadSoil, triadReal } from './triadground.js';
// every picture the site needs, by name: size of the view, and what is in it at time t (0 to 1)
export const SCENES = {
  // the triad standing in soil cut open at the front, its roots showing (since 26 Dec 2026)
  triad: { vw: 1312, vh: 860, fixed: triadSoil, make: (t) => triadReal(t, false), opts: (t) => ({ yaw: -0.12 * (1 - t) ** 1.6, view: { at: [0, 215, 0], width: 1312 }, elev: 0.10, fade: [50, 195, 400, 620], fadeTop: 60 }) },
  triadtall: { vw: 740, vh: 960, fixed: triadSoil, make: (t) => triadReal(t, true), opts: (t) => ({ yaw: -0.12 * (1 - t) ** 1.6, view: { at: [-4, 240, 0], width: 740 }, elev: 0.10, fade: [50, 195, 250, 370], fadeTop: 60 }) },
  vision: { S: WIDE }, visiontall: { S: TALL },
};
for (const k of ['vision', 'visiontall']) { const c = SCENES[k], S = c.S; Object.assign(c, { vw: S.width, vh: S.height, fixed: () => soil(S), make: (t, settled) => growing(S, t, settled), opts: () => ({ view: { at: [0, S.top - S.height / 2, 0], width: S.width }, elev: 0.085, fade: [62, 200, ...S.ends] }) }); }
export { makeRenderer, develop, onColour, save, log };
