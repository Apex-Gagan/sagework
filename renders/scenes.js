import { makeRenderer, develop, onColour, save, log } from './render.js';
import { soil, growing } from './ground.js';
import * as cast from './cast.js';
import { triadSoil, triadReal } from './triadground.js';
import { readPeople, peoplePictures } from './real.js';
import * as stage from './stages.js';
import { WIDE, TALL, shelterSoil, shelterGrowing } from './shelter.js';

const look = (S, fade, elev = 0.085) => () => ({ view: { at: [0, S.top - S.height / 2, 0], width: S.width }, elev, fade: [...fade, ...S.ends] });
const vision = (S) => ({ vw: S.width, vh: S.height, fixed: () => shelterSoil(S), make: (t) => shelterGrowing(S, t), opts: look(S, [32, 118], 0.12) });
const stages = (S) => ({ vw: S.width, vh: S.height, fixed: () => stage.stagesSoil(S), make: (t, settled) => stage.stagesGrowing(S, t, settled), opts: look(S, [32, 118]) });
const people = (S) => ({ vw: S.width, vh: S.height, fixed: () => soil(S), make: (t, settled) => growing(S, t, settled), opts: look(S, [62, 200]) });
const triad = (vw, vh, at, sides, narrow) => ({ vw, vh, fixed: triadSoil, make: (t) => triadReal(t, narrow), opts: (t) => ({ yaw: -0.12 * (1 - t) ** 1.6, view: { at, width: vw }, elev: 0.1, fade: [50, 195, ...sides], fadeTop: 60 }) });

/** Every picture the site needs, by name: the size of the view, and what is in it at time t (0 to 1). */
export const SCENES = {
  triad: triad(1312, 860, [0, 215, 0], [400, 620], false),
  triadtall: triad(740, 960, [-4, 240, 0], [250, 370], true),
  vision: vision(WIDE),
  visiontall: vision(TALL),
  // earlier visions, not on the site now: a tree's stages of growth (30 Dec 2026), and people growing from the soil
  stages: stages(stage.WIDE),
  stagestall: stages(stage.TALL),
  people: people(cast.WIDE),
  peopletall: people(cast.TALL),
};
/** What has to be read before a scene can be drawn: the vision's people and their pictures. */
export const ready = async (R) => { if (await readPeople()) R.setPictures(await peoplePictures()); };
export { makeRenderer, develop, onColour, save, log };
