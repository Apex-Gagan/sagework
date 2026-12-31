import { Mesh, V, MAT, rng, lerp, clamp, smooth, noise, fbm } from './mesh.js';
import { skeleton, drawWood, drawLeaves, crown, plates } from './wood.js';

// The SAGE Triad's tree: three stems grown into one trunk, each opening into its own part of the
// crown, in soil cut open at the front. The trunk stands on the edge of the cut, so that its foot
// can be seen dividing into the roots.
const TRUNK_Z = -30;
const HALF = 640, DEEP = 236, BACK = 300;

// height of the ground: a low mound under the trunk, falling away at the back
const tsurf = (x, z) => 3 * Math.sin(x * 0.006 + 0.8) + 2.5 * Math.sin(x * 0.017) + (fbm(x * 0.03 + 40, z * 0.03, 3.3, 4) - 0.45) * 9 + 9 * Math.exp(-((x / 120) ** 2)) * Math.exp(-(((z - TRUNK_Z) / 80) ** 2)) - 22 * smooth(-150, -BACK, z);
// how far the cut face bulges forward at (x, y): broken clods, down to crumbs
export const cutFace = (x, y) => (fbm(x * 0.030, y * 0.040, 1.7, 4) - 0.45) * 17 + (fbm(x * 0.11, y * 0.12, 9, 3) - 0.45) * 7 + (noise(x * 0.42, y * 0.42, 4) - 0.5) * 2.6;

/** Soil cut open at the front, with stones in it and grass on top. It never moves, so it is built once. */
export function earth({ half, deep, back, surf, bare = [], clear = null, step = 2.3, seed = 9, stones = 0.62, tufts = 1.9 }) {
  const M = new Mesh(), R = rng(seed), nx = Math.round((2 * half) / step), P = [], U = [];
  const row = (at) => { const p = [], u = []; for (let i = 0; i <= nx; i++) { p.push(at(-half + i * step)); u.push([0, 0]); } P.push(p); U.push(u); };
  const ny = Math.round(deep / step); for (let j = ny; j >= 0; j--) { const e = smooth(0, 0.05, j / ny); row((x) => { const y = lerp(surf(x, 0), -deep, j / ny); return [x, y, cutFace(x, y) * e + 2 * (1 - e)]; }); }
  const nz = 50; for (let j = 1; j <= nz; j++) { const z = -back * (j / nz) ** 1.35; row((x) => [x, surf(x, z), z]); }
  M.grid(P, U, MAT.SOIL, M.obj(0.5), 0, false, true);
  // clods and stones, in the cut and on top
  for (let i = 0; i < half * stones; i++) { const x = (R() * 2 - 1) * half, on = R() < 0.35, y = on ? 0 : -8 - R() * deep * 0.85, z = on ? -R() * 200 : 0, s = on ? 1.4 + 2.6 * R() ** 3 : 1.4 + 6.5 * R() ** 4; const st = !on && R() < 0.5, a = R() * 6.28; M.blob([x, on ? surf(x, z) + s * 0.2 : y, on ? z : cutFace(x, y) - s * 0.25], [[Math.cos(a) * s * 1.3, Math.sin(a) * s * 0.5, 0], [-Math.sin(a) * s * 0.75, Math.cos(a) * s * 0.75, 0], [0, 0, s]], { mat: st ? MAT.STONE : MAT.SOIL, obj: M.obj(R()), rough: 0.35, freq: 1.6, seed: i, nu: 7, nv: 10 }); }
  // grass, in tufts, none against the trunks
  for (let i = 0; i < half * tufts; i++) { const x = (R() * 2 - 1) * half, z = -6 - (back - 10) * R() ** 0.8, y = surf(x, z); if (fbm(x * 0.012, z * 0.02, 8, 2) < 0.33 || clear?.(x, z) || bare.some((b) => Math.hypot((x - b[0]) / 1.2, z - b[1]) < b[2])) continue;
    const n = 4 + R() * 8, big = 0.55 + 0.8 * R(); let o = 0; for (let k = 0; k < n; k++) { const a = R() * 6.28, h = (6 + 14 * R()) * big, lean = 0.25 + 0.7 * R(), b = [x + (R() - 0.5) * 8, y - 1, z + (R() - 0.5) * 8], w = 0.42 + 0.32 * R(), G = [], W = []; if (k % 3 === 0) o = M.obj(R()); for (let q = 0; q <= 3; q++) { const t = q / 3, c = [b[0] + Math.cos(a) * lean * h * t * t, b[1] + h * t, b[2] + Math.sin(a) * lean * h * t * t], ww = w * (1 - t * 0.92); G.push([V.add(c, [-Math.sin(a) * ww, 0, Math.cos(a) * ww]), V.add(c, [Math.sin(a) * ww, 0, -Math.cos(a) * ww])]); W.push([[t, -1], [t, 1]]); } M.grid(G, W, MAT.GRASS, o); } }
  return M;
}
export const triadSoil = () => earth({ half: HALF, deep: DEEP, back: BACK, surf: tsurf, bare: [[0, TRUNK_Z, 58]] });

/**
 * Roots in the cut face, spreading from a trunk's foot. `first`: the main ones, [x at the foot,
 * angle, length, group]; -PI/2 is straight down. `soil`: { surf, top } of the ground there.
 */
export function rootSkeleton({ x: X = 0, first, wide, deep, count, base, seed, surf, z0, groupAt = () => 1, tip = 0.46, front = 12, above = 13 }) {
  const R = rng(seed * 311 + 5), top = surf(X, 0);
  const guides = first.map(([x, a, l, group], i) => { const pts = [[X + x * 0.55, top + above, z0 * 0.45], [X + x * 0.88, top + above * 0.2, front * 0.6], [X + x * 1.08, top - 9, front]]; let ang = lerp(a, -Math.PI / 2, 0.35), p = pts[2]; const n = Math.max(2, Math.round(l / 9)); for (let k = 0; k < n; k++) { ang = lerp(ang, a, 0.35) + (noise(k * 0.6, i * 3.7, seed) - 0.5) * 0.9; p = [p[0] + Math.cos(ang) * 9, p[1] + Math.sin(ang) * 9, 3]; pts.push(p); } return { pts, group }; });
  const points = []; for (let t = 0; t < count * 60 && points.length < count; t++) { const u = R() * 2 - 1, v = R(), x = u * wide, y = -12 - v * (deep - 12); if (u * u + (v * 0.94) ** 2 > 1 || R() > Math.exp(-Math.hypot(u * 1.1, v) * 1.25) * 1.15) continue; points.push({ p: [X + x, top + y, 3], group: groupAt(x, y) }); }
  const S = skeleton({ guides, points, step: 6, kill: 9, reach: 62, up: -0.10, wander: 0.95, inertia: 0.75, seed, tip, base, flat: true });
  // half in the soil, half out of it, winding between the two
  const held = new Set(S.starts.flatMap((ids) => ids.slice(0, 2)));
  for (let i = 0; i < S.P.length; i++) { if (held.has(i)) continue; const p = S.P[i], y = Math.min(p[1], surf(p[0], 0) - 3 - S.rad[i] * 0.9); p[1] = y; p[2] = cutFace(p[0], y) + 1.6 + S.rad[i] * 0.30 + (noise(p[0] * 0.05, y * 0.05, seed + S.rad[i] * 0.1) - 0.46) * 4 + (front - 1) * Math.exp(-((S.len[i] / 62) ** 2)); }
  return S;
}

/** The fine hairs on the roots, once they are grown. */
export function rootHairs(M, S, g, { seed = 3, share = 0.5, span = 0.72 } = {}) {
  for (let i = 0; i < S.P.length; i++) { const R = rng(seed * 9001 + i * 17), own = g - (S.birth?.[i] ?? (S.len[i] / S.longest) * span); if (own < 0.1 || S.parent[i] < 0 || S.rad[i] > 3.2 || R() > share) continue; const a = R() * 6.28, l = (5 + 13 * R() * R()) * smooth(0.1, 0.28, own); let p = S.P[i], d = [Math.cos(a), Math.sin(a) - 0.25, 0]; const pts = [p]; for (let k = 0; k < 4; k++) { d = V.norm(V.add(d, [(R() - 0.5) * 0.9, (R() - 0.5) * 0.9, 0])); p = V.add(p, V.mul(d, l / 4)); pts.push([p[0], p[1], cutFace(p[0], p[1]) + 0.8]); } M.tube(pts, [0.26, 0.23, 0.2, 0.16, 0.1], { segs: 3, mat: MAT.OLDROOT, obj: M.obj(R(), 0, 0, 0), group: S.group[i] }); }
}

// ---- the trunk ----
const FORK = 152, TWIST = 1.55, TOP = [Math.PI - 0.1, Math.PI / 2 + 0.1, 0.1]; // which way each stem leaves: left, front, right
const stem = (k, y) => { const t = clamp(y / FORK), a = TOP[k] - TWIST * (1 - t), r = lerp(25, 21, smooth(0, 0.55, t)) + 5 * smooth(0.72, 1.05, y / FORK); return [Math.cos(a) * r, y, Math.sin(a) * r * 0.9]; };
const thickness = (y) => lerp(22, 18.5, clamp(y / FORK));
const BUTTRESS = [[2.95, 21], [2.35, 15], [1.85, 13], [1.35, 14], [0.85, 15], [0.22, 21], [-0.7, 16], [-1.7, 14], [-2.6, 17]];
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** The three stems as one: how far the trunk reaches at angle a and height y, and whose wood that is. */
function reachAt(a, y) {
  const u = [Math.cos(a), Math.sin(a)], k = 1.3, rs = thickness(y); let sum = Math.exp((rs * 0.62) / k), best = -1e9, who = 0;
  for (let i = 0; i < 3; i++) { const c = stem(i, y), along = c[0] * u[0] + c[2] * u[1], off = c[0] * u[1] - c[2] * u[0], q = rs * rs - off * off, d = q > 0 ? along + Math.sqrt(q) : -1e9; if (q > 0) sum += Math.exp(d / k); if (d > best) { best = d; who = i; } }
  let r = k * Math.log(sum); const f = clamp(1 - Math.max(0, y) / 92); r += 13 * f ** 2.4; for (const [b, h] of BUTTRESS) { const s = turn(a - b + 0.10 * Math.sin(y * 0.05 + b)); r += h * Math.exp(-((s / 0.23) ** 2)) * f ** 3.1; }
  return [r, who];
}
function drawTrunk(M, by, size) {
  const segs = 300, y0 = -40, y1 = FORK + 20, rows = 190, P = [], UV = [], own = []; let along = 0;
  for (let j = 0; j <= rows; j++) { const y = lerp(y0, y1, j / rows), row = [], uv = [], ow = [], lid = Math.sqrt(Math.max(0.0004, 1 - clamp((y - (FORK - 46)) / 66) ** 2)), sunk = lerp(1, 0.62, smooth(-8, y0, y)); along += (y1 - y0) / rows;
    for (let i = 0; i <= segs; i++) { const a = ((i % segs) / segs) * Math.PI * 2; const [r0, who] = reachAt(a, y); const lump = (fbm(Math.cos(a) * 1.6 + 5, y * 0.022, Math.sin(a) * 1.6, 3) - 0.45) * 9, knot = 6 * Math.exp(-((turn(a - 1.15) / 0.20) ** 2) - ((y - 96) / 9) ** 2) - 5 * Math.exp(-((turn(a - 1.15) / 0.09) ** 2) - ((y - 96) / 4.2) ** 2); const r = Math.max(0.5, ((r0 + lump + knot) * lid * sunk + plates(a, y, 40, 2) * 2.4 * lid) * size); row.push([Math.cos(a) * r, y + by, TRUNK_Z + Math.sin(a) * r * 0.94]); uv.push([along, i / segs]); ow.push(who + 1); }
    P.push(row); UV.push(uv); own.push(ow); }
  M.grid(P, UV, 0, M.obj(0.42, 1, 62, 1.0), 0, true, false, (j, i) => MAT.OLDBARK | (own[j][i] << 8));
}
// roots that run along the ground and dive into it
function drawSurfaceRoots(M, g) { [[2.98, 150, 10], [2.62, 105, 8], [0.16, 160, 10], [-0.35, 110, 8], [-0.95, 90, 8], [-2.2, 95, 8], [-2.75, 120, 9]].forEach(([a, l, r], i) => { const R = rng(i * 77 + 4), L = l * smooth(0.05, 0.75, g), pts = [], rs = [], n = 26, thick = 0.12 + 0.88 * g; for (let q = 0; q <= n; q++) { const t = q / n, aa = a + (noise(t * 3.2, i, 5) - 0.5) * 1.1 * t, d = 30 + L * t, x = Math.cos(aa) * d, z = Math.min(-10, TRUNK_Z + Math.sin(aa) * d * 0.8), rr = Math.max(0.5, lerp(r, 1.6, t ** 0.7) * thick); pts.push([x, tsurf(x, z) + lerp(12, 0, smooth(0, 0.3, t)) + rr * lerp(0.35, -1.6, smooth(0.35, 1, t)) + (noise(t * 6, i, 9) - 0.5) * 3, z]); rs.push(rr); } M.tube(pts, rs, { segs: 22, mat: MAT.OLDBARK, obj: M.obj(R(), 0.8, 12, 0.7), group: Math.cos(a) < 0 ? 1 : 3, rough: 0.2, seed: i * 3 }); }); }

// ---- the crown: limbs drawn by hand as far as the leaves, which then find their own way ----
// `forks`: limbs that leave another one: [the limb, how far along it, points]
const LAYOUT = {
  wide: {
    limbs: [[[-62, 196, -18], [-118, 226, -8], [-168, 262, -26], [-236, 292, -18], [-300, 340, -34], [-372, 392, -22], [-440, 430, -30]], [[10, 214, -14], [-6, 268, -30], [14, 322, -22], [-4, 388, -34], [10, 446, -26], [-2, 508, -30]], [[64, 200, -22], [112, 238, -34], [176, 262, -22], [232, 306, -34], [308, 336, -20], [378, 398, -30], [446, 424, -24]]],
    forks: [[0, 0.44, [[-176, 312, -10], [-214, 372, -26], [-252, 430, -8], [-262, 510, -20]]], [0, 0.40, [[-206, 236, -44], [-282, 262, -60], [-366, 270, -44], [-460, 306, -56]]], [0, 0.66, [[-330, 420, -50], [-352, 486, -40], [-392, 556, -50]]],
      [1, 0.40, [[-44, 326, -10], [-82, 372, -26], [-116, 440, -14], [-122, 512, -30]]], [1, 0.46, [[52, 344, -46], [84, 402, -30], [118, 448, -46], [128, 520, -30]]],
      [2, 0.42, [[186, 316, -40], [218, 380, -24], [250, 432, -40], [268, 516, -28]]], [2, 0.38, [[208, 238, -8], [286, 256, 4], [372, 276, -12], [462, 300, 0]]], [2, 0.66, [[336, 418, 0], [350, 490, -12], [398, 552, 0]]]],
    crowns: [{ at: [-378, 404, -28], r: [222, 192, 128], clumps: 46 }, { at: [0, 442, -30], r: [188, 166, 122], clumps: 38 }, { at: [378, 404, -28], r: [222, 192, 128], clumps: 46 }], base: 16.5, roots: { wide: 380, deep: 212, count: 1700 } },
  tall: {
    limbs: [[[-52, 204, -18], [-92, 246, -10], [-124, 304, -26], [-172, 356, -20], [-202, 420, -28], [-222, 480, -24]], [[8, 220, -14], [-7, 290, -30], [12, 372, -22], [-5, 452, -34], [8, 540, -26], [0, 620, -30]], [[54, 208, -22], [94, 252, -32], [130, 300, -20], [168, 362, -30], [202, 418, -24], [222, 484, -30]]],
    forks: [[0, 0.42, [[-150, 262, -46], [-200, 290, -56], [-250, 322, -44]]], [0, 0.52, [[-112, 370, -8], [-128, 440, -20], [-150, 510, -10]]], [1, 0.52, [[-42, 436, -12], [-74, 500, -26], [-98, 570, -14]]], [1, 0.56, [[46, 446, -46], [78, 510, -30], [100, 576, -44]]], [2, 0.42, [[156, 262, -8], [202, 292, 2], [250, 320, -10]]], [2, 0.52, [[116, 372, -44], [132, 442, -30], [152, 512, -44]]]],
    crowns: [{ at: [-202, 410, -28], r: [134, 172, 108], clumps: 32 }, { at: [0, 560, -30], r: [160, 148, 108], clumps: 30 }, { at: [202, 410, -28], r: [134, 172, 108], clumps: 32 }], base: 15.5, roots: { wide: 290, deep: 212, count: 1350 } },
};
const FOOT = [[-44, -2.98, 92, 1], [-34, -2.62, 84, 1], [-22, -2.25, 80, 1], [-10, -1.86, 70, 2], [3, -1.50, 78, 2], [15, -1.16, 64, 2], [25, -0.86, 80, 3], [35, -0.50, 84, 3], [45, -0.17, 92, 3]];
const made = {};
function shapes(narrow) {
  const key = narrow ? 'tall' : 'wide'; if (made[key]) return made[key]; const L = LAYOUT[key], by = tsurf(0, TRUNK_Z) - 1.5;
  // from point to point in short steps, never quite straight
  const wind = (pts, limb, k, hold) => { let last = pts[pts.length - 1]; limb.forEach((q) => { const n = Math.max(2, Math.round(V.len(V.sub(q, last)) / 8)); for (let i = 1; i <= n; i++) { const p = V.lerp(last, q, i / n); pts.push(V.add(p, [(noise(p[1] * 0.05, k, 3) - 0.5) * 11, (noise(p[0] * 0.05, k, 7) - 0.5) * 11, (noise(p[1] * 0.05, k, 11) - 0.5) * 11])); } last = q; }); for (let r = 0; r < 4; r++) for (let i = hold; i < pts.length - 1; i++) pts[i] = V.lerp(pts[i], V.lerp(pts[i - 1], pts[i + 1], 0.5), 0.5); return pts; };
  const guides = L.limbs.map((limb, k) => { const pts = []; for (let y = -8; y <= FORK; y += 8) { const c = stem(k, y); pts.push([c[0], c[1] + by, c[2] + TRUNK_Z]); } return { pts: wind(pts, limb, k, 20), group: k + 1 }; });
  L.forks.forEach(([k, at, limb], j) => { const i = Math.round(guides[k].pts.length * at); guides.push({ pts: wind([guides[k].pts[i]], limb, 5 + j, 1).slice(1), group: k + 1, from: [k, i] }); });
  const points = L.crowns.flatMap((c, k) => crown({ ...c, clump: [34, 58], per: 30, seed: 20 + k * 3, group: k + 1 }));
  const tree = skeleton({ guides, points, step: 6.5, kill: 10, reach: 80, up: 0.05, wander: 0.5, inertia: 0.55, seed: 5, tip: 0.5, base: L.base });
  // inside the trunk and just out of it, a limb is as thick as its stem
  tree.starts.slice(0, 3).forEach((ids) => ids.forEach((i, j) => { tree.rad[i] = Math.max(tree.rad[i], lerp(18.5, tree.rad[i], smooth(17, 34, j))); }));
  const roots = rootSkeleton({ ...L.roots, first: FOOT, base: 13, seed: 6, surf: tsurf, z0: TRUNK_Z, groupAt: (x, y) => { const a = Math.atan2(y + 6, x); return a < -2.05 ? 1 : a < -1.05 ? 2 : 3; } });
  return (made[key] = { tree, roots, by, centre: { 1: L.crowns[0].at, 2: L.crowns[1].at, 3: L.crowns[2].at } });
}
/** The tree at time t (0 to 1). */
export function triadReal(t, narrow = false) {
  const M = new Mesh(), g = 0.05 + 0.95 * t, { tree, roots, by, centre } = shapes(narrow);
  // a young trunk is slender: its stems stand closer together, and move apart as they thicken
  const girth = lerp(0.10, 1, g ** 0.85), P = tree.P.slice(); tree.starts.slice(0, 3).forEach((ids) => ids.slice(0, 36).forEach((i, j) => { const k = lerp(girth, 1, smooth(12, 35, j)), p = P[i]; P[i] = [p[0] * k, p[1], TRUNK_Z + (p[2] - TRUNK_Z) * k]; }));
  drawWood(M, { ...tree, P }, g, { skin: MAT.OLDBARK, moss: 0.5, seed: 2 });
  if (g > 0.24) drawTrunk(M, by, girth);
  drawSurfaceRoots(M, g);
  drawLeaves(M, tree, g, { mats: { 1: MAT.SAGE, 2: MAT.AQUA, 3: MAT.AMBER }, size: narrow ? 14.5 : 15, width: 0.52, carry: 4.4, each: 3, spray: 6, centre, seed: 4 });
  const rg = smooth(0, 0.95, g); drawWood(M, roots, rg, { skin: MAT.OLDROOT, seed: 5, least: 0.24, plate: 3.6, rough: 0.24, collar: 1.3, cap: 10.5 }); rootHairs(M, roots, rg);
  return M;
}
