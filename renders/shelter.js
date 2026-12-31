import { Mesh, V, MAT, rng, lerp, clamp, smooth, noise, fbm } from './mesh.js';
import { twig } from './plants.js';
import { earth } from './triadground.js';
import { drawTree } from './stages.js';
import { person as drawn, palms as drawnPalms, CLOTH } from './figures.js';
import { hasPeople, realPerson, realPalms } from './real.js';
import { apple } from './care.js';

// Vision & Philosophy: people first, and a place that grows round them. Someone reads, two share a
// meal, one looks after the plants, a parent and child arrive (behaviour); a light timber shelter
// with shade, air and daylight (environment); a living tree through the middle of it, whose roots run
// under everything (biology). The people are there from the start; the film grows the rest.
const FLOOR = 15, H = 152; // the deck, and how tall a grown person is
const ground = (x, z) => 2.6 * Math.sin(x * 0.006 + 0.8) + 1.8 * Math.sin(x * 0.017) + (fbm(x * 0.03 + 40, z * 0.03, 3.3, 4) - 0.45) * 7 - 24 * smooth(-190, -330, z);
// the people: real models if they are there (real.js), and simple drawn figures if not
const person = (M, role, look, place) => (hasPeople() ? realPerson(M, role, place) : drawn(M, { ...look, ...place }));
const palms = (role, look, place) => (hasPeople() ? realPalms(role, place) : drawnPalms({ ...look, ...place }));
const base = { surf: ground, half: 1000 };
export const WIDE = { ...base, width: 1760, height: 640, top: 522, ends: [640, 845], roof: 262, front: -34, back: -168,
  wings: [{ from: -474, to: 6, posts: [-462, -234, -6] }, { from: 134, to: 494, posts: [146, 482] }],
  bench: -352, table: -120, bed: 330, walkers: -634, shrubs: [[-522, -140, 54], [548, -74, 62], [664, -120, 44]],
  trees: [{ x: 70, z: -100, h: 474, spread: 258, base: 17, seed: 12, limbs: 10, fork: 0.62, middle: 0.80, deep: 0.215, clumps: 54, clump: [32, 54], leaf: 14, fruit: 22, from: 0.04, to: 0.90, roots: { wide: 560, deep: 128, count: 1300 } },
    { x: 606, z: -60, h: 188, spread: 58, base: 4.6, seed: 3, limbs: 5, clumps: 13, clump: [17, 27], leaf: 14, from: 0.34, to: 0.94, roots: { wide: 74, deep: 82, count: 90 } }] };
export const TALL = { ...base, half: 560, width: 664, height: 632, top: 512, ends: [1e5, 2e5], roof: 250, front: -34, back: -168,
  wings: [{ from: -318, to: -26, posts: [-306, -38] }, { from: 98, to: 322, posts: [110, 310] }],
  bench: null, table: -172, bed: 240, walkers: null, shrubs: [],
  trees: [{ x: 36, z: -100, h: 478, spread: 214, base: 16, seed: 12, limbs: 10, fork: 0.58, middle: 0.775, deep: 0.225, clumps: 46, clump: [30, 50], leaf: 15, fruit: 18, from: 0.04, to: 0.90, roots: { wide: 340, deep: 128, count: 950 } }] };

// ---- plain pieces ----
/** A box between two corners. along: the way its timber runs (0 x, 1 up, 2 z). */
function box(M, a, b, mat, obj) { const [x0, y0, z0] = a, [x1, y1, z1] = b; if (x1 - x0 < 0.05 || y1 - y0 < 0.05 || z1 - z0 < 0.05) return; const T = [0, 0], face = (p, q, r, s, n) => { M.tri(p, q, r, n, n, n, T, T, T, mat | (obj << 12)); M.tri(p, r, s, n, n, n, T, T, T, mat | (obj << 12)); };
  face([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]); face([x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [0, 0, -1]); face([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [0, 1, 0]); face([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]); face([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [1, 0, 0]); face([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]); }
const timber = (M, a, b, along, own, dark = 0) => box(M, a, b, MAT.TIMBER, M.obj(along, own, dark));
const round = (M, at, profile, colour, kind = 3) => M.tube(profile.map(([y]) => V.add(at, [0, y, 0])), profile.map(([, r]) => r), { segs: 28, mat: MAT.PLAIN, obj: M.obj(...colour, kind) });

// ---- what is there from the start: the ground, the floor, the people and what they use ----
export function shelterSoil(S) {
  const left = S.wings[0].from, right = S.wings[S.wings.length - 1].to; const under = (x, z) => x > left - 12 && x < right + 12 && z < S.front + 22 && z > S.back - 10;
  const M = earth({ half: S.half, deep: 210, back: 300, surf: ground, stones: 0.4, clear: under, bare: S.trees.map((t) => [t.x, t.z, 26]) }); const R = rng(31);
  // the deck: boards running away from us, on a bearer, with the tree's own ground left open
  const T = S.trees[0], open = (x) => Math.abs(x - T.x) < 54; const w = 15; for (let x = left; x < right - 1; x += w) { if (open(x + w / 2)) continue; timber(M, [x + 0.5, FLOOR - 4, S.back - 6], [x + w - 0.5, FLOOR, S.front + 16], 2, R(), 0.12); }
  for (const [a, b] of [[left, T.x - 54], [T.x + 54, right]]) timber(M, [a, FLOOR - 13, S.front + 8], [b, FLOOR - 4, S.front + 13], 0, R(), 0.2);
  // somewhere to sit and read
  if (S.bench !== null) { const x = S.bench; timber(M, [x - 62, FLOOR + 33, -112], [x + 46, FLOOR + 37, -76], 0, 0.31); for (const q of [-54, 34]) timber(M, [x + q, FLOOR, -108], [x + q + 6, FLOOR + 33, -80], 1, 0.4); timber(M, [x - 62, FLOOR + 52, -114], [x + 46, FLOOR + 66, -110], 0, 0.52); for (const q of [-54, 36]) timber(M, [x + q, FLOOR + 30, -115], [x + q + 5, FLOOR + 66, -111], 1, 0.44);
    const look = { pose: 'read', skin: 'light', top: CLOTH.teal, bottom: CLOTH.sand, hair: 'long', shoes: CLOTH.slate }, place = { h: H, at: [x - 24, FLOOR, -92], yaw: 32 }; person(M, 'reader', look, place); const [a, b] = palms('reader', look, place); book(M, V.add(V.lerp(a, b, 0.5), [3, 1, 2]), 32); }
  // a shared meal
  { const x = S.table, y = FLOOR; timber(M, [x - 52, y + 57, -122], [x + 52, y + 61, -66], 0, 0.7); for (const q of [-44, 38]) for (const z of [-116, -78]) timber(M, [x + q, y, z], [x + q + 5, y + 57, z + 5], 1, 0.35);
    for (const s of [-1, 1]) { timber(M, [x + s * 82 - 17, y + 34, -112], [x + s * 82 + 17, y + 38, -76], 0, 0.2); for (const q of [-14, 10]) timber(M, [x + s * 82 + q, y, -108], [x + s * 82 + q + 4, y + 34, -80], 1, 0.6); }
    person(M, 'eater', { pose: 'eat', skin: 'warm', top: CLOTH.amber, bottom: CLOTH.denim, hair: 'bun' }, { h: H, at: [x - 84, y, -94], yaw: 6 }); person(M, 'talker', { pose: 'talk', skin: 'deep', top: CLOTH.forest, bottom: CLOTH.sand, hair: 'short', old: true, shoes: CLOTH.slate }, { h: H * 1.04, at: [x + 84, y, -94], yaw: 174 });
    const t = y + 61, clay = [0.62, 0.58, 0.50]; round(M, [x + 2, t, -92], [[0, 5], [1, 8], [5, 12.5], [8, 14.5], [8.3, 13.6], [5, 11], [2, 6], [1.6, 0.4]], [0.42, 0.30, 0.18]); [[-5, 8, -88], [5, 8.4, -90], [0, 8, -98], [0.5, 14, -92]].forEach(([a, b, c], i) => apple(M, [x + 2 + a, t + b, c], 5, [0.2 * (i - 1), 1, 0.1], { seed: 0.4 + i * 0.17 }));
    for (const s of [-1, 1]) { round(M, [x + s * 33, t, -90], [[0, 6], [0.8, 10], [1.6, 11], [1.8, 10.4], [1, 0.4]], clay); round(M, [x + s * 21, t, -76], [[0, 2.6], [0.4, 3.2], [7, 3.7], [7.2, 3.1], [2, 2.6], [1.8, 0.2]], [0.10, 0.27, 0.22]); } }
  // a bed of greens, and someone looking after it
  { const x = S.bed, y = FLOOR; timber(M, [x - 58, y, -108], [x + 66, y + 34, -104], 0, 0.15); timber(M, [x - 58, y, -70], [x + 66, y + 16.6, -66], 0, 0.62); timber(M, [x - 58, y + 17, -70], [x + 66, y + 34, -66], 0, 0.25); for (const q of [-58, 62]) timber(M, [x + q, y, -104], [x + q + 4, y + 34, -70], 2, 0.5); box(M, [x - 54, y + 4, -104], [x + 62, y + 30, -70], MAT.SOIL, M.obj(0.5));
    person(M, 'gardener', { pose: 'tend', skin: 'warm', top: CLOTH.cream, bottom: CLOTH.teal, hair: 'tail', bare: true }, { h: H * 0.98, at: [x - 82, y, -88], yaw: 6 }); }
  // hand in hand: the child walks just ahead, where the parent's hand is
  if (S.walkers !== null) { const x = S.walkers, z = -60, tall = { pose: 'lead', skin: 'deep', top: CLOTH.sage, bottom: CLOTH.slate, hair: 'short', bare: true }, little = { pose: 'child', skin: 'deep', top: CLOTH.amber, bottom: CLOTH.denim, hair: 'bun', bare: true }; const big = { h: H * 1.04, at: [x, ground(x, z), z], yaw: 2 }, small = { h: H * 0.68, at: [0, 0, 0], yaw: 2 };
    const hand = palms('parent', tall, big)[0], reach = palms('child', little, small)[1], cx = hand[0] - reach[0] + 3, cz = hand[2] - reach[2]; small.at = [cx, ground(cx, cz), cz]; person(M, 'parent', tall, big); person(M, 'child', little, small); }
  return M;
}
/** An open book held up to read, its cover towards us. */
function book(M, at, yaw) { const a = (yaw * Math.PI) / 180, f = [Math.cos(a), 0, Math.sin(a)], s = [-Math.sin(a), 0, Math.cos(a)], up = V.norm(V.add(V.mul(f, 0.45), [0, 0.9, 0])), out = V.norm(V.cross(s, up)); for (const [lift, colour, w0, h0] of [[0, [0.52, 0.22, 0.03], 12.5, 17], [-0.7, [0.70, 0.66, 0.58], 11.8, 16]]) for (const k of [1, -1]) { const w = V.norm(V.add(V.mul(s, k), V.mul(f, -0.32))), P = [], U = []; for (let i = 0; i <= 1; i++) { const q = V.add(at, V.add(V.mul(w, i * w0), V.mul(out, lift * (V.dot(out, f) > 0 ? 1 : -1)))); P.push([q, V.add(q, V.mul(up, h0))]); U.push([[0, 0], [0, 0]]); } M.grid(P, U, MAT.PLAIN, M.obj(...colour, 0)); } }

// ---- what grows round them ----
/** The shelter: posts come up, beams run out from them, and the slats that shade it are laid one by one. */
function shelter(M, S, t) {
  const top = S.roof; let n = 0; S.wings.forEach(({ from, to, posts }, w) => { const near = w ? 1 : -1; const R = rng(50 + w);
    posts.forEach((x, i) => { const order = w ? i : posts.length - 1 - i, g = smooth(0.10 + order * 0.05, 0.30 + order * 0.05, t); for (const z of [S.front, S.back]) timber(M, [x - 4.5, FLOOR, z - 4.5], [x + 4.5, FLOOR + (top - FLOOR) * g, z + 4.5], 1, R()); });
    const g = smooth(0.32, 0.54, t); if (g > 0.01) for (const z of [S.front, S.back]) { const a = near < 0 ? lerp(to, from, g) : from, b = near < 0 ? to : lerp(from, to, g); timber(M, [a, top, z - 4], [b, top + 13, z + 4], 0, R()); }
    const step = 21, count = Math.floor((to - from - 6) / step) + 1; for (let i = 0; i < count; i++) { const k = near < 0 ? count - 1 - i : i, x = from + 3 + k * step, s = smooth(0.46 + 0.34 * (i / count), 0.54 + 0.34 * (i / count), t), own = R(); n++; if (s < 0.02) continue; const y = top + 13 + (1 - s) * 26, len = lerp(0.2, 1, s); const mid = (S.front + S.back) / 2, halfz = ((S.front - S.back) / 2 + 24) * len; timber(M, [x, y, mid - halfz], [x + 5.5, y + 15, mid + halfz], 2, own); } });
}
const leafy = (M, at, { n, h, leaf, seed, g, spread = 1, width = 0.42 }) => { const R = rng(seed); for (let i = 0; i < n; i++) { const a = i * 2.39996 + R(), r = Math.sqrt(i / n) * spread, d = V.norm([Math.cos(a) * 0.55 * (r / spread + 0.2), 1, Math.sin(a) * 0.4]); twig(M, V.add(at, [Math.cos(a) * r, 0, Math.sin(a) * r * 0.6]), d, { len: h * (0.65 + 0.5 * R()), r: 1.5, n: 7, leaf: leaf * (0.8 + 0.4 * R()), mat: MAT.SAGE, rand: rng(seed * 100 + i), grown: clamp(g * 1.25 - 0.25 * R()), lift: 0.35, width, wood: MAT.STEM, droop: 0.8, spread: 1.15, wild: 1 }); } };
/** Everything that grows, at time t (0 to 1). */
export function shelterGrowing(S, t) {
  const M = new Mesh(); shelter(M, S, t);
  for (const T of S.trees) { const g = clamp((t - T.from) / (T.to - T.from)); if (g > 0.01) drawTree(M, S, T, g, clamp((t - 0.82) / 0.17)); }
  const beds = smooth(0.18, 0.80, t); if (beds > 0.02) for (let i = 0; i < 9; i++) leafy(M, [S.bed - 44 + i * 12, FLOOR + 29, -86 + (i % 2) * 8], { n: 4, h: 27 + 9 * ((i * 0.37) % 1), leaf: 15, seed: 60 + i, g: clamp(beds * 1.3 - 0.03 * i), spread: 5, width: 0.5 });
  S.shrubs.forEach(([x, z, h], i) => { const g = clamp((t - 0.30 - 0.05 * i) / 0.55); if (g > 0.02) leafy(M, [x, ground(x, z) - 1, z], { n: 17, h, leaf: 17, seed: 80 + i, g, spread: h * 0.42 }); });
  return M;
}
