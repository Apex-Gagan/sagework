import { Mesh, V, MAT, rng, lerp, clamp, smooth, noise, fbm } from './mesh.js';
import { skeleton, drawWood, drawLeaves, crown, plates } from './wood.js';
import { earth, rootSkeleton, rootHairs } from './triadground.js';
import { growing, surf as mound } from './ground.js';
import { apple } from './care.js';

// The vision of 30 Dec 2026, not on the site now: one plant's life, read from left to right. A seed, a sprout, a seedling, a
// sapling, a young tree, and at the right end the full tree in fruit. Nothing else is in it.
// from, to: when each grows, as a share of the film. The fruit comes last.
const tree = (x, h, spread, base, from, to, more) => ({ x, z: -26, h, spread, base, from, to, ...more });
export const WIDE = { width: 2000, height: 660, top: 538, half: 1000, ends: [720, 960], tree: 425, plants: [
  { kind: 'seed', x: -648, h: 1, from: 0, to: 0.08, seed: 3 },
  { kind: 'sprout', x: -556, h: 44, from: 0.03, to: 0.20, seed: 4 },
  { kind: 'seedling', x: -442, h: 98, from: 0.10, to: 0.34, seed: 8, leaves: 9, leaf: 44 } ],
  trees: [
    tree(-284, 188, 58, 4.4, 0.18, 0.50, { seed: 3, limbs: 5, clumps: 13, clump: [17, 27], leaf: 15, roots: { wide: 70, deep: 78, count: 90 } }),
    tree(-34, 322, 122, 9.5, 0.30, 0.70, { seed: 8, limbs: 7, clumps: 27, clump: [26, 42], leaf: 14, roots: { wide: 135, deep: 118, count: 320 } }),
    tree(425, 488, 246, 18.5, 0.40, 0.93, { seed: 12, limbs: 10, clumps: 60, clump: [34, 58], leaf: 14.5, fruit: 40, roots: { wide: 285, deep: 150, count: 950 } }) ] };
export const TALL = { width: 800, height: 700, top: 576, half: 560, ends: [1e5, 2e5], tree: 172, plants: [
  { kind: 'seed', x: -362, h: 1, from: 0, to: 0.10, seed: 3 },
  { kind: 'sprout', x: -306, h: 48, from: 0.04, to: 0.24, seed: 4 },
  { kind: 'seedling', x: -226, h: 104, from: 0.13, to: 0.42, seed: 8, leaves: 9, leaf: 46 } ],
  trees: [
    tree(-108, 226, 66, 5.4, 0.24, 0.60, { seed: 3, limbs: 5, clumps: 14, clump: [19, 30], leaf: 16, roots: { wide: 80, deep: 90, count: 110 } }),
    tree(166, 520, 204, 18.5, 0.38, 0.93, { seed: 12, limbs: 10, clumps: 56, clump: [34, 56], leaf: 16, fruit: 34, roots: { wide: 235, deep: 160, count: 850 } }) ] };

export const stagesSoil = (S) => earth({ half: S.half, deep: 210, back: 300, surf: (x, z) => surf(S, x, z), stones: 0.4, bare: S.trees.map((t) => [t.x, t.z, 12 + t.base * 2.2]) });

const surf = (S, x, z) => (S.surf ? S.surf(x, z) : mound(S, x, z));

/** The finished shape of a tree: a trunk drawn by hand with limbs winding up it, and a crown and roots that find their own way. */
function shape(S, T) {
  if (T.made) return T.made; const { x, z, h, spread, base, seed, limbs, clumps, clump } = T, R = rng(seed * 401), by = surf(S, x, z) - 1.5, bend = h * 0.03;
  const trunk = []; const n = Math.round((h * 0.80) / 7); for (let i = 0; i <= n; i++) { const t = i / n, e = smooth(0.12, 0.5, t); trunk.push([x + e * bend * Math.sin(t * 5 + seed) * 1.4, by - 8 + (h * 0.80 + 8) * t, z + e * bend * Math.cos(t * 4 + seed)]); }
  const guides = [{ pts: trunk }]; for (let i = 0; i < limbs; i++) { const u = i / (limbs - 1), t = lerp(T.fork ?? 0.36, 0.84, u ** 0.9), k = Math.round(t * n), a = i * 2.39996 + seed + (R() - 0.5) * 0.5, len = spread * lerp(0.80, 0.42, u) * (0.88 + 0.24 * R()); let p = trunk[k], rise = lerp(0.42, 0.95, u); const pts = [], m = Math.max(4, Math.round(len / 7)); for (let q = 1; q <= m; q++) { const s = q / m, aa = a + (noise(q * 0.22, i * 5, seed) - 0.5) * 1.5, up = rise * (0.85 + 0.7 * s) + (noise(q * 0.3, i * 5, seed + 9) - 0.5) * 0.7; const d = V.norm([Math.cos(aa), up, Math.sin(aa) * 0.62]); p = V.add(p, V.mul(d, len / m)); pts.push(p); } guides.push({ pts, from: [0, k] }); }
  const at = [x, by + h * (T.middle ?? 0.645), z], r = [spread, h * (T.deep ?? 0.345), spread * 0.62]; const points = crown({ at, r, clumps, clump, per: 30, seed, hollow: 0.28 });
  const wood = skeleton({ guides, points, step: 6.5, kill: 10, reach: 80, up: 0.05, wander: 0.5, inertia: 0.55, seed, tip: 0.5, base });
  const k = base / 18.5, first = [[-44, -2.95, 90], [-32, -2.55, 82], [-20, -2.15, 76], [-7, -1.78, 66], [6, -1.42, 70], [19, -1.02, 74], [31, -0.60, 82], [44, -0.20, 90]].filter((_, i) => base > 8 || i % 2 === 1 || i === 6).map(([a, b, c]) => [a * k, b, c * lerp(0.35, 1, k), 1]);
  const roots = rootSkeleton({ ...T.roots, x, first, base: base * 0.66, seed: seed + 2, surf: (a, b) => surf(S, a, b), z0: z, front: 3 + 9 * k, above: 7 * k });
  // where the fruit hangs: from the outer twigs, towards the front, never crowded
  const fruit = []; if (T.fruit) { const ends = wood.P.map((p, i) => [p, i]).filter(([p, i]) => !wood.kids[i].length && Math.abs(p[0] - x) < spread * 0.88 && p[2] > z + spread * 0.12 && p[1] > by + h * (T.fork ?? 0.34) && p[1] < by + h * 0.93); for (let q = 0; q < 4000 && fruit.length < T.fruit; q++) { const [p] = ends[Math.floor(R() * ends.length)]; const c = [p[0], p[1] - 15, p[2] + 7]; if (fruit.some((f) => Math.hypot(f.c[0] - c[0], f.c[1] - c[1]) < 42)) continue; fruit.push({ c, from: p, tone: R(), late: R(), lean: [(R() - 0.5) * 0.35, 1, 0.12] }); } }
  return (T.made = { wood, roots, by, fruit, centre: { 1: at } });
}

const BUTTRESS = [2.9, 2.2, 1.55, 0.9, 0.2, -0.8, -2.1], turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** The foot of a trunk, spreading into its roots. */
function foot(M, T, by, thick) {
  const { x, z, base, seed } = T, H = base * 5.2, segs = base > 12 ? 220 : 90, rows = base > 12 ? 110 : 46, P = [], UV = []; let along = 0; const y0 = -base * 2;
  for (let j = 0; j <= rows; j++) { const y = lerp(y0, H, j / rows), f = clamp(1 - Math.max(0, y) / H), row = [], uv = [], sunk = lerp(1, 0.62, smooth(0, y0, y)); along += (H - y0) / rows; for (let i = 0; i <= segs; i++) { const a = ((i % segs) / segs) * Math.PI * 2; let r = base * (0.93 + 0.50 * f ** 2.4 + 0.18 * (fbm(Math.cos(a) * 1.6 + seed, (y / base) * 0.45, Math.sin(a) * 1.6, 3) - 0.45) * (1 - f * 0.2)); for (const b of BUTTRESS) r += base * 0.62 * Math.exp(-((turn(a - b + 0.2 * Math.sin(b * 7 + seed)) / 0.25) ** 2)) * f ** 3; r = (r * sunk + plates(a, y, base * 1.4, seed) * base * 0.09 * smooth(0, 0.12, f)) * thick * lerp(0.90, 1, smooth(0, 0.10, f)); row.push([x + Math.cos(a) * r, by + y, z + Math.sin(a) * r * 0.95]); uv.push([along, i / segs]); } P.push(row); UV.push(uv); }
  M.grid(P, UV, MAT.OLDBARK, M.obj(0.42, 0.9, Math.max(6, Math.round(base * 2.1)), clamp(base / 15, 0.2, 1)), 0, true, false);
}

export function drawTree(M, S, T, g, ripe) {
  const { wood, roots, by, fruit, centre } = shape(S, T); const big = T.base > 12;
  drawWood(M, wood, g, { skin: MAT.OLDBARK, moss: big ? 0.45 : 0.15, seed: T.seed, plate: big ? 4.4 : 3 }); if (g > 0.12) foot(M, T, by, g ** 0.8);
  drawLeaves(M, wood, g, { mats: MAT.SAGE, size: T.leaf, width: 0.52, carry: 4.4, each: 3, spray: 6, centre, seed: T.seed });
  const rg = smooth(0, 0.95, g); drawWood(M, roots, rg, { skin: MAT.OLDROOT, seed: T.seed + 1, least: 0.24, plate: 3.6, rough: 0.24, collar: 1.3, cap: 10.5 }); rootHairs(M, roots, rg, { seed: T.seed });
  fruit.forEach(({ c, from, tone, late, lean }) => { const s = smooth(late * 0.5, late * 0.5 + 0.5, ripe); if (s < 0.05) return; const r = 8.8 * s, at = V.lerp(from, c, 0.5 + 0.5 * s); M.tube([from, V.lerp(from, at, 0.5), V.add(at, [0, r * 0.62, 0])], [0.55, 0.5, 0.6], { segs: 5, mat: MAT.STEM, obj: M.obj(tone, 0.8) }); apple(M, at, r, lean, { seed: 0.25 + 0.75 * tone, stalk: false }); });
}

/** Everything that grows, at time t (0 to 1). What is fully grown goes into `settled`, once each. */
export function stagesGrowing(S, t, settled = null) {
  const M = growing({ ...S, people: null, care: null }, t);
  for (const T of S.trees) { const g = clamp((t - T.from) / (T.to - T.from)); if (g <= 0.01) continue; const ripe = T.fruit ? clamp((t - 0.84) / 0.15) : 1;
    if (g < 1 || ripe < 1) { drawTree(M, S, T, g, ripe); continue; }
    if (!T.grown) { T.grown = new Mesh(); drawTree(T.grown, S, T, 1, 1); }
    if (settled) settled.push(T.grown); else M.append(T.grown); }
  return M;
}
