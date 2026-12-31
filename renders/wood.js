import { V, MAT, rng, lerp, clamp, smooth, noise, fbm, cells } from './mesh.js';
// How a real tree fills its space. Points are scattered where the crown (or the roots) will be, and
// the wood grows towards them, dividing on the way ("space colonisation"). A branch is as thick as
// what it carries. The finished shape is worked out once; a moment of the film shows part of it.
const GOLD = 2.39996;

/**
 * Grows a skeleton. `guides` are the limbs drawn by hand: { pts, group, from } (`from`: [guide, point]
 * it leaves another one at). `points` are what it grows towards: { p, group }.
 */
export function skeleton({ guides, points, step = 7, kill = 12, reach = 75, up = 0.05, wander = 0.35, inertia = 0.45, seed = 1, rounds = 260, tip = 0.42, base = 14, flat = false }) {
  const P = [], parent = [], kids = [], group = [], fixed = [], R = rng(seed * 7919 + 13), starts = [];
  const put = (p, up0, g, hold) => { P.push(p); parent.push(up0); kids.push([]); group.push(g); fixed.push(hold); if (up0 >= 0) kids[up0].push(P.length - 1); return P.length - 1; };
  guides.forEach((g) => { let last = g.from ? starts[g.from[0]][g.from[1]] : -1; const ids = []; g.pts.forEach((p) => { last = put(p, last, g.group ?? 1, true); ids.push(last); }); starts.push(ids); });
  const n = points.length, near = new Int32Array(n).fill(-1), dist = new Float64Array(n).fill(1e9), live = new Uint8Array(n).fill(1);
  const see = (i) => { const q = P[i]; for (let a = 0; a < n; a++) { if (!live[a] || (points[a].group ?? 1) !== group[i]) continue; const t = points[a].p, d = Math.hypot(t[0] - q[0], t[1] - q[1], t[2] - q[2]); if (d < dist[a]) { dist[a] = d; near[a] = i; if (d < kill) live[a] = 0; } } };
  for (let i = 0; i < P.length; i++) see(i);
  const tired = new Set();
  for (let r = 0; r < rounds; r++) {
    const pull = new Map(); const add = (a) => { const i = near[a]; if (i < 0 || tired.has(i)) return; const d = V.norm(V.sub(points[a].p, P[i])); const s = pull.get(i); pull.set(i, s ? V.add(s, d) : d); };
    let far = new Map(); for (let a = 0; a < n; a++) if (live[a]) { if (dist[a] < reach) add(a); else { const g = points[a].group ?? 1, b = far.get(g); if (b === undefined || dist[a] < dist[b]) far.set(g, a); } }
    for (const [g, a] of far) { let some = false; for (const i of pull.keys()) if (group[i] === g) { some = true; break; } if (!some) add(a); }
    if (!pull.size) break;
    const fresh = [];
    for (const [i, s] of pull) {
      if (kids[i].length > 2) { tired.add(i); continue; }
      let d = V.norm(s); const back = parent[i] >= 0 ? V.norm(V.sub(P[i], P[parent[i]])) : d;
      d = V.norm(V.add(V.add(d, V.mul(back, inertia)), [(R() - 0.5) * wander, up + (R() - 0.5) * wander, flat ? 0 : (R() - 0.5) * wander]));
      const p = V.add(P[i], V.mul(d, step * (0.85 + 0.3 * R())));
      if (kids[i].some((k) => V.len(V.sub(P[k], p)) < step * 0.85)) { tired.add(i); continue; }
      fresh.push(put(p, i, group[i], false));
    }
    fresh.forEach(see);
  }
  const N = P.length;
  // ease the kinks out
  for (let k = 0; k < 2; k++) { const Q = P.map((p, i) => (parent[i] < 0 || !kids[i].length || fixed[i] ? p : V.lerp(p, V.lerp(P[parent[i]], P[kids[i].reduce((a, b) => (b > a ? a : b))], 0.5), 0.45))); for (let i = 0; i < N; i++) P[i] = Q[i]; }
  // what each node carries, and so how thick it is
  const load = new Float64Array(N); for (let i = N - 1; i >= 0; i--) { load[i] += kids[i].length ? 0.07 : 1; if (parent[i] >= 0) load[parent[i]] += load[i]; }
  const len = new Float64Array(N); let longest = 0; for (let i = 0; i < N; i++) { len[i] = parent[i] < 0 ? 0 : len[parent[i]] + V.len(V.sub(P[i], P[parent[i]])); longest = Math.max(longest, len[i]); }
  const heaviest = {}; for (let i = 0; i < N; i++) if (parent[i] < 0) heaviest[group[i]] = Math.max(heaviest[group[i]] ?? 0, load[i]);
  const most = Math.max(...Object.values(heaviest)), pow = Math.log(base / tip) / Math.log(most); const rad = Array.from(load, (w) => tip * Math.max(1, w) ** pow);
  // runs of wood: each goes on along its heaviest child, and the others start runs of their own
  const chains = []; const follow = (i, up0) => { const ids = up0 >= 0 ? [up0, i] : [i]; const later = []; for (let k = i; kids[k].length; ) { const ks = [...kids[k]].sort((a, b) => load[b] - load[a]); ks.slice(1).forEach((o) => later.push([o, k])); k = ks[0]; ids.push(k); } chains.push({ ids, side: up0 >= 0 }); later.forEach(([o, k]) => follow(o, k)); };
  for (let i = 0; i < N; i++) if (parent[i] < 0) follow(i, -1);
  return { P, parent, kids, group, load, len, longest, rad, chains, starts };
}

const catmull = (a, b, c, d, t) => [0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t));

/** When each part of the skeleton comes up, and how thick it has got by moment g. */
export const ageOf = (S, span) => { const born = S.birth ?? (S.birth = Array.from(S.len, (l) => (l / S.longest) * span)); return { born, thick: (i, g) => clamp((g - born[i]) / Math.max(0.05, 1 - born[i])) ** 0.8 }; };

/** The wood at moment g (0 to 1). `skin`: BARK or ROOT. `most`: no run is thicker than this. */
export function drawWood(M, S, g, { span = 0.72, skin = MAT.BARK, moss = 0.3, bump = 1, least = 0.3, seed = 1, plate = 4.4, collar = 1.45, rough = 0.16, cap = 1e9 } = {}) {
  const { born, thick } = ageOf(S, span);
  S.chains.forEach(({ ids, side }, c) => {
    const at = side ? 1 : 0; if (born[ids[at]] >= g) return;
    const pts = [], rs = [];
    for (let k = 0; k < ids.length; k++) {
      const i = ids[k], r = Math.min(cap, side && k === 0 ? Math.min(S.rad[i] * 0.66, S.rad[ids[1]] * collar) : S.rad[i]);
      if (k && born[i] > g) { const j = ids[k - 1], f = clamp((g - born[j]) / Math.max(1e-6, born[i] - born[j])); if (f > 0.05) { pts.push(V.lerp(S.P[j], S.P[i], f)); rs.push(least); } break; }
      pts.push(S.P[i]); rs.push(Math.max(least, r * thick(side && k === 0 ? ids[1] : i, g)));
    }
    if (pts.length < 2) return;
    const big = Math.max(...rs), sub = big > 2 ? 4 : big > 0.8 ? 2 : 1, F = [], FR = [];
    for (let k = 0; k < pts.length - 1; k++) for (let q = 0; q < sub; q++) { const t = q / sub; F.push(sub > 1 ? catmull(pts[Math.max(0, k - 1)], pts[k], pts[k + 1], pts[Math.min(pts.length - 1, k + 2)], t) : pts[k]); FR.push(lerp(rs[k], rs[k + 1], t)); }
    F.push(pts[pts.length - 1]); FR.push(rs[rs.length - 1] * 0.7);
    const full = Math.min(cap, S.rad[ids[at]]), around = full > 1.6 ? Math.max(4, Math.round((2 * Math.PI * full) / plate)) : 0;
    const segs = big > 7 ? 40 : big > 3.5 ? 24 : big > 1.6 ? 13 : big > 0.7 ? 7 : 5;
    M.tube(F, FR, { segs, mat: skin, obj: M.obj((c * 0.618 + seed * 0.37) % 1, moss * smooth(1, 6, full), around, bump * clamp(full / 7, 0.12, 1)), group: S.group[ids[at]], rough: big > 1.2 ? rough : 0.05, seed: seed * 3.1 + c * 1.7 });
  });
}

/**
 * The leaves at moment g: along the last twigs, and in a spray at each tip. Young wood that will be
 * bare later carries a few of its own until the twigs take over.
 */
export function drawLeaves(M, S, g, { span = 0.72, mats, size = 16, width = 0.5, droop = 0.6, carry = 3.4, each = 2, spray = 5, centre = null, seed = 1, wild = 1, first = 1, late = 0.03 } = {}) {
  const { born } = ageOf(S, span); const N = S.P.length;
  for (let i = 0; i < N; i++) {
    const own = g - born[i]; if (own <= 0 || S.parent[i] < 0) continue;
    const leafy = S.load[i] <= carry, end = !S.kids[i].length; const R = rng(seed * 100003 + i * 31), k = S.group[i];
    const show = leafy ? smooth(late, late + 0.17, own) : first * smooth(0, 0.05, own) * (1 - smooth(0.10, 0.26, own)); if (show < 0.06 || (!leafy && i % 2)) continue;
    const p = S.P[i], tan = V.norm(V.sub(p, S.P[S.parent[i]])); let side = V.cross(tan, [0.21, 0.32, 0.92]); side = V.norm(V.len(side) < 0.1 ? [1, 0, 0] : side);
    const count = end ? spray : each, c = centre?.[k], out = c ? V.norm(V.sub(p, c)) : [0, 0.4, 0.6];
    for (let q = 0; q < count; q++) {
      const a = R(), b = R(), e = R(), f = R(), h = R(); if (!end && h < 0.10) continue;
      const s = V.rot(side, tan, (i * 1.7 + q) * GOLD + (a - 0.5) * 0.9), along = end ? lerp(0.95, 0.15, q / count) : 0.45;
      const dir = V.norm(V.add(V.add(V.mul(tan, along), V.mul(s, end && q === 0 ? 0.15 : 0.9)), V.add(V.mul(out, 0.28), [(b - 0.5) * 0.5, 0.10 + (e - 0.5) * 0.4, (f - 0.5) * 0.5 + 0.08])));
      const face = V.norm(V.add(V.add([0, 0.95, 0.38], V.mul(out, 0.45)), [(a - 0.5) * 1.2, (b - 0.5) * 0.9, (e - 0.5) * 1.2]));
      const L = size * (0.62 + 0.62 * a * (0.5 + 0.5 * f) + 0.12 * h) * (leafy ? 1 : 1.15), start = V.sub(p, V.mul(tan, end ? q * 0.9 : (q / count) * 5)), stem = V.add(start, V.mul(V.norm(V.add(dir, [0, 0.2, 0])), L * 0.17 * show));
      if (L > 9) M.tube([start, stem], [0.32, 0.24], { segs: 4, mat: MAT.STEM, obj: M.obj(a, 0.35), group: k });
      // the leaves outside catch the light and are younger; those inside are deeper
      const outer = c ? clamp(V.dot(V.sub(p, c), [0.0, 0.0048, 0.0024]) + 0.45) : 0.5;
      M.leaf(stem, dir, face, { length: L, width: width * (0.82 + 0.36 * e), fold: 0.16 + 0.30 * b, curl: droop * (0.35 + 1.1 * f), shape: 0.68 + 0.14 * b, tip: 1.05 + 0.35 * e, twist: (h - 0.5) * 0.9, ripple: 0.012 + 0.024 * e, open: show, nu: L > 24 ? 10 : 7, nv: 4, mat: mats[k] ?? mats, obj: M.obj(b, clamp(0.04 + 0.62 * outer + 0.36 * (f - 0.5)), wild ? 0.01 + 0.98 * h : 0, wild && a * 7.7 % 1 < 0.10 ? 0.25 + 0.6 * f : 0), group: k, phase: a * 6 });
    }
  }
}

/** Points for a crown to grow towards: rounded clumps of foliage with light between them. */
export function crown({ at, r, clumps, clump, per, seed, group = 1, hollow = 0.35 }) {
  const R = rng(seed * 557 + 3), C = [], out = [];
  for (let t = 0; t < 4000 && C.length < clumps; t++) { const u = [R() * 2 - 1, R() * 2 - 1, R() * 2 - 1], d = V.len(u); if (d > 1 || d < hollow || (u[1] < -0.72)) continue; const p = [at[0] + u[0] * r[0], at[1] + u[1] * r[1], at[2] + u[2] * r[2]], s = lerp(clump[0], clump[1], R()); if (C.some((q) => V.len(V.sub(q.p, p)) < (q.s + s) * 0.62)) continue; C.push({ p, s }); }
  C.forEach(({ p, s }) => { for (let i = 0; i < per; i++) { let u; do u = [R() * 2 - 1, R() * 2 - 1, R() * 2 - 1]; while (V.len(u) > 1); out.push({ p: V.add(p, [u[0] * s * 1.15, u[1] * s * 0.72, u[2] * s]), group }); } });
  return out;
}

/** How far bark stands out at an angle (0 to 1) and height: cracked plates, longer than wide. */
export const plates = (a, y, n, seed) => { const x = Math.cos(a) * n * 0.16, z = Math.sin(a) * n * 0.16, w = fbm(x * 0.8 + seed, y * 0.03, z * 0.8, 3); const [f1, f2] = cells(x + w * 1.1 + seed, y * 0.055 + w * 0.8, z); return smooth(0.02, 0.30, f2 - f1) * (0.75 + 0.5 * w); };
