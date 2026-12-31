import { V, MAT } from './mesh.js';
import { POSES } from './figures.js';
// The vision's people: models from Microsoft's Rocketbox library (MIT licence), posed by pose.html.
// They are not kept in the project: README.md says where they come from and how to get them.

/** The drawn figures' poses (figures.js), with hands that hold things, and with each foot's own place on
    the floor, right then left: [forwards, to the side, toes out, heel up (toes up below 0)]. Lengths are
    in body heights. seat: how high what they sit on is; hips: how high the hips are then,
    if long clothes would be taken for the seat; knees: how far apart they fall, in degrees. */
export const POSE = {
  read: { ...POSES.read, seat: 0.243, hips: 0.312, knees: 3, feet: [[0.180, 0.060, 6, 0], [0.235, 0.060, 6, 0]] },
  eat: { ...POSES.eat, seat: 0.250, knees: 6, feet: [[0.215, 0.060, 8, 0], [0.178, 0.060, 8, 0]] },
  talk: { ...POSES.talk, arms: [[20, 12, 68, -8], [26, 14, 82, 0]], seat: 0.240, knees: 10, feet: [[0.180, 0.075, 12, 0], [0.225, 0.075, 12, 0]] },
  tend: { ...POSES.tend, lean: [21, 33, 43, 46], arms: [[12, 5, 14], [28, 9, 10]], feet: [[0.045, 0.055, 8, 0], [-0.075, 0.055, 12, 0]] },
  lead: { ...POSES.lead, straight: 0.99, feet: [[-0.175, 0.040, 6, 24], [0.130, 0.040, 6, -10]] },
  child: { ...POSES.child, arms: [[24, 9, 12], [-77, 2, 12]], straight: 0.99, feet: [[0.115, 0.045, 6, -8], [-0.150, 0.045, 6, 26]] } };
/** Who plays whom. */
export const CAST = {
  reader: { model: 'Female_Adult_09', pose: 'read' },
  eater: { model: 'Female_Adult_05', pose: 'eat' },
  talker: { model: 'Male_Adult_03', pose: 'talk' },
  gardener: { model: 'Female_Adult_08', pose: 'tend' },
  parent: { model: 'Male_Adult_17', pose: 'lead' },
  child: { model: 'Male_Child_01', pose: 'child' },
};
const ROLES = Object.keys(CAST), PARTS = ['body', 'head', 'opacity'];
let posed = null;
export const hasPeople = () => posed !== null;

/** Reads the posed people. False if they have not been made yet. */
export async function readPeople() {
  if (posed) return true; const all = {};
  for (const role of ROLES) { const a = await fetch(`out/person-${role}.json`); if (!a.ok) return false; const [v, k] = await Promise.all([`out/person-${role}.bin`, `out/person-${role}-kind.bin`].map(async (u) => new Float32Array(await (await fetch(u)).arrayBuffer()))); all[role] = { ...(await a.json()), v, k }; }
  posed = all; return true;
}
/** Their pictures of skin, clothes and hair, three to a person, in the order the materials count them. */
export const peoplePictures = async () => Promise.all(ROLES.flatMap((r) => PARTS.map(async (p) => { const a = await fetch(`models/${CAST[r].model}/${p}.png`); return a.ok ? createImageBitmap(await a.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }) : null; })));

const put = (q, { h, yaw = 0, at }) => { const a = (yaw * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [at[0] + (q[0] * c - q[2] * s) * h, at[1] + q[1] * h, at[2] + (q[0] * s + q[2] * c) * h]; };
/** One of them into the scene. h: how tall they would stand; at: what is under their feet; yaw as in figures.js. */
export function realPerson(M, role, place) {
  const { v, k } = posed[role], layer = ROLES.indexOf(role) * 3, objs = PARTS.map((_, i) => M.obj(layer + i, i, 0, 0)), turn = { ...place, h: 1, at: [0, 0, 0] };
  for (let t = 0; t < k.length; t++) { const a = [], n = [], u = []; for (let c = 0; c < 3; c++) { const i = (t * 3 + c) * 8; a.push(put([v[i], v[i + 1], v[i + 2]], place)); n.push(V.norm(put([v[i + 3], v[i + 4], v[i + 5]], turn))); u.push([v[i + 6], v[i + 7]]); } M.tri(...a, ...n, ...u, (k[t] === 2 ? MAT.STRANDS : MAT.PHOTO) | (objs[k[t]] << 12)); }
}
export const realPalms = (role, place) => posed[role].palms.map((p) => put(p, place));
/** How high they sit, in the scene's units. */
export const seatOf = (role, h) => posed[role].seat * h;
