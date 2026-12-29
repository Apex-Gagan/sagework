import { Mesh, V, MAT, rng, lerp, clamp, smooth, noise, fbm } from './mesh.js';
import { triadTree } from './plants.js';

// The SAGE Triad tree standing in soil that is cut open at the front, so its roots show.
// The trunk stands a little behind the cut; its roots come over the edge and down the face.
export const TRUNK_Z = -34;
const HALF = 640, DEEP = 236, BACK = 300;

// height of the ground: a low mound under the trunk, falling away at the back
export const tsurf = (x, z) => 3 * Math.sin(x * 0.006 + 0.8) + 2.5 * Math.sin(x * 0.017) + (fbm(x * 0.03 + 40, z * 0.03, 3.3, 4) - 0.45) * 9 + 9 * Math.exp(-((x / 120) ** 2)) * Math.exp(-(((z - TRUNK_Z) / 80) ** 2)) - 22 * smooth(-150, -BACK, z);
// how far the cut face bulges forward at (x, y)
const face = (x, y) => (fbm(x * 0.035, y * 0.05, 1.7, 4) - 0.45) * 20 + (noise(x * 0.12, y * 0.13, 9) - 0.5) * 6 + (noise(x * 0.27, y * 0.27, 4) - 0.5) * 5;

// the soil: never moves, so it is built once
export function triadSoil() {
  const M = new Mesh(), R = rng(9), H = HALF, o = M.obj(0.5); const step = 2.7, nx = Math.round((2 * H) / step); const P = [], U = [];
  const ny = Math.round(DEEP / step); for (let j = ny; j >= 0; j--) { const row = [], uv = []; for (let i = 0; i <= nx; i++) { const x = -H + i * step, top = tsurf(x, 0), y = lerp(top, -DEEP, j / ny); row.push([x, y, face(x, y) * smooth(0, 0.05, j / ny) + 2 * (1 - smooth(0, 0.05, j / ny))]); uv.push([0, 0]); } P.push(row); U.push(uv); }
  const nz = 46; for (let j = 1; j <= nz; j++) { const row = [], uv = [], z = -BACK * (j / nz) ** 1.35; for (let i = 0; i <= nx; i++) { const x = -H + i * step; row.push([x, tsurf(x, z), z]); uv.push([0, 0]); } P.push(row); U.push(uv); }
  M.grid(P, U, MAT.SOIL, o, 0, false, true);
  // clods and stones, in the cut and on top
  for (let i = 0; i < H * 0.62; i++) { const x = (R() * 2 - 1) * H, on = R() < 0.35, y = on ? 0 : -8 - R() * 200, z = on ? -R() * 200 : 0, s = on ? 1.6 + 3 * R() ** 3 : 1.6 + 8.5 * R() ** 4; const yy = on ? tsurf(x, z) + s * 0.2 : y, zz = on ? z : face(x, y) - s * 0.25; const st = !on && R() < 0.5; const a = R() * 6.28; M.blob([x, yy, zz], [[Math.cos(a) * s * 1.3, Math.sin(a) * s * 0.5, 0], [-Math.sin(a) * s * 0.75, Math.cos(a) * s * 0.75, 0], [0, 0, s]], { mat: st ? MAT.STONE : MAT.SOIL, obj: M.obj(R()), rough: 0.35, freq: 1.6, seed: i, nu: 6, nv: 8 }); }
  // grass: short tufts, none right round the trunk so the root flare shows
  const tufts = H * 1.9; for (let i = 0; i < tufts; i++) { const x = (R() * 2 - 1) * H, z = -6 - 290 * R() ** 0.8, y = tsurf(x, z); if (fbm(x * 0.012, z * 0.02, 8, 2) < 0.33) continue; if (Math.hypot(x / 1.3, z - TRUNK_Z) < 80) continue; const n = 4 + R() * 7, big = 0.6 + 0.8 * R(); for (let k = 0; k < n; k++) { const a = R() * 6.28, h = (7 + 15 * R()) * big, lean = 0.25 + 0.6 * R(); const b = [x + (R() - 0.5) * 7, y - 1, z + (R() - 0.5) * 7], w = 0.55 + 0.35 * R(), P2 = [], U2 = [], o2 = k % 3 ? M.objs.length / 4 - 1 : M.obj(R()); for (let q = 0; q <= 3; q++) { const t = q / 3, c = [b[0] + Math.cos(a) * lean * h * t * t, b[1] + h * t, b[2] + Math.sin(a) * lean * h * t * t], ww = w * (1 - t * 0.92); P2.push([V.add(c, [-Math.sin(a) * ww, 0, Math.cos(a) * ww]), V.add(c, [Math.sin(a) * ww, 0, -Math.cos(a) * ww])]); U2.push([[t, -1], [t, 1]]); } M.grid(P2, U2, MAT.GRASS, o2); } }
  return M;
}

// roots spreading down the cut face from (x, top), between angles a0 and a1 (downwards is -PI/2)
function faceRoots(M, x, top, { depth, spread, r, n, seed, grown, obj, group, a0, a1, thread = 0.1 }) {
  if (grown <= 0.02) return; const fat = (g) => lerp(thread, 1, smooth(0, 1, g) ** 1.2), part = smooth(0, 0.7, grown); const R0 = rng(seed * 31 + 7);
  const go = (p, a, len, rad, lvl, t0, id) => { const g = clamp((grown - t0) / (1 - t0)); if (g < 0.03) return; const R = rng(id); const st = 18, L = len * smooth(0, 0.9, g); const pts = [p]; let ang = a; const w = R() * 50;
    for (let i = 1; i <= st; i++) { ang += (noise(i * 0.5 + w, lvl, 2) - 0.5) * 0.55; ang = lerp(ang, -Math.PI / 2, 0.02); const q = pts[i - 1]; const nx = q[0] + Math.cos(ang) * (L / st), ny = Math.min(q[1] + Math.sin(ang) * (L / st), tsurf(nx, 0) - 4 - rad * 0.7 - 7 * (i / st)); pts.push([nx, ny, lerp(q[2], 6.5 + (fbm(nx * 0.035, ny * 0.05, 1.7, 4) - 0.45) * 20 + (noise(i * 0.7 + w, 3, lvl) - 0.5) * 5, 0.6)]); }
    M.tube(pts, pts.map((_, i) => Math.max(0.28, rad * (1 - (i / st) ** 0.8 * 0.86)) * fat(g)), { segs: lvl ? 7 : 14, mat: MAT.ROOT, obj, group, rough: 0.16, seed: w });
    if (lvl < 3 && rad > 0.7) { const kids = lvl ? 3 : 5; for (let i = 0; i < kids; i++) { const u = 0.2 + 0.72 * ((i + R() * 0.6) / kids), k = Math.floor(u * st); go(pts[k], a + (i % 2 ? 1 : -1) * (0.45 + 0.6 * R()), len * (0.34 + 0.3 * R()) * (1 - u * 0.35), rad * 0.42 * (1 - u * 0.4), lvl + 1, clamp(t0 + u * 0.4, 0, 0.8), id * 7 + i + 1); } } };
  for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5; const a = lerp(a0, a1, u) + (R0() - 0.5) * 0.16; const down = Math.abs(Math.sin(a)); go([x + (u - 0.5) * r * 2.0 * part, top - 2, 5], a, lerp(spread, depth, down ** 1.5) * (0.82 + 0.36 * R0()), r * (0.7 + 0.3 * down), 0, 0, seed * 1000 + i * 97); }
}

// the tree at time t (0 to 1), standing in the soil. Each domain's roots spread their own way,
// under its own branch: Biology to the left, Environment down, Behaviour to the right.
export function triadReal(t, narrow = false) {
  const g = 0.05 + 0.95 * t, by = tsurf(0, TRUNK_Z) - 1.5;
  const ground = (x, z) => tsurf(x, z + TRUNK_Z) - by - 1;
  const M = triadTree({ g, narrow, real: true, ground, front: -TRUNK_Z - 6 });
  for (let i = 0; i < M.count * 9; i += 3) { M.p[i + 1] += by; M.p[i + 2] += TRUNK_Z; }
  const fans = [[-Math.PI + 0.22, -Math.PI / 2 - 0.32, -15], [-Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55, 0], [-Math.PI / 2 + 0.32, -0.22, 15]];
  const rg = smooth(0, 0.9, g), obj = M.obj(0.3, 0, 1.8, 1.2);
  fans.forEach(([a0, a1, dx], k) => faceRoots(M, dx, tsurf(dx, 0) - 1, { depth: narrow ? 185 : 205, spread: narrow ? 190 : 270, r: 10.5, n: 4, seed: 40 + k * 7, grown: rg, obj, group: k + 1, a0, a1, thread: 0.08 }));
  return M;
}
