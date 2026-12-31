import { makeRenderer, develop, onColour, save, log } from './render.js';
import { soil, growing } from './ground.js';
import * as cast from './cast.js';
import { triadSoil, triadReal } from './triadground.js';
import { WIDE, TALL, visionSoil, visionGrowing } from './vision.js';

const look = (S, fade) => () => ({ view: { at: [0, S.top - S.height / 2, 0], width: S.width }, elev: 0.085, fade: [...fade, ...S.ends] });
const vision = (S) => ({ vw: S.width, vh: S.height, fixed: () => visionSoil(S), make: (t, settled) => visionGrowing(S, t, settled), opts: look(S, [32, 118]) });
const people = (S) => ({ vw: S.width, vh: S.height, fixed: () => soil(S), make: (t, settled) => growing(S, t, settled), opts: look(S, [62, 200]) });
const triad = (vw, vh, at, sides, narrow) => ({ vw, vh, fixed: triadSoil, make: (t) => triadReal(t, narrow), opts: (t) => ({ yaw: -0.12 * (1 - t) ** 1.6, view: { at, width: vw }, elev: 0.1, fade: [50, 195, ...sides], fadeTop: 60 }) });

/** Every picture the site needs, by name: the size of the view, and what is in it at time t (0 to 1). */
export const SCENES = {
  triad: triad(1312, 860, [0, 215, 0], [400, 620], false),
  triadtall: triad(740, 960, [-4, 240, 0], [250, 370], true),
  vision: vision(WIDE),
  visiontall: vision(TALL),
  // the vision until 30 Dec 2026: people growing from the soil. Not on the site now
  people: people(cast.WIDE),
  peopletall: people(cast.TALL),
};
export { makeRenderer, develop, onColour, save, log };
