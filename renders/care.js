import { V, MAT, rng, lerp, clamp, spline } from './mesh.js';
// Signs of someone caring for the trees, without showing anyone: a watering can, fruit, a basket.

// an apple: round, dimpled at both ends, on a short stalk. bite = [centre, radius] eats a scoop out
export function apple(M, c, r, up = [0, 1, 0], { seed = 0.5, bite = null, stalk = true } = {}) {
  if (r < 0.4) return; const U = V.norm(up), S0 = V.norm(V.cross(U, Math.abs(U[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1])), T0 = V.cross(U, S0); const nu = 18, nv = 24, P = [], UV = [], eaten = [];
  for (let i = 0; i <= nu; i++) { const th = (i / nu) * Math.PI, row = [], uv = [], ea = []; for (let j = 0; j <= nv; j++) { const ph = ((j % nv) / nv) * 2 * Math.PI; const rr = r * (1 - 0.22 * Math.exp(-(th * th) / 0.1) - 0.12 * Math.exp(-((Math.PI - th) ** 2) / 0.12)) * (1 + 0.035 * Math.sin(ph * 5 + seed * 9) * Math.sin(th)); let p = V.add(c, V.add(V.mul(U, Math.cos(th) * rr * 0.92), V.add(V.mul(S0, Math.sin(th) * Math.cos(ph) * rr), V.mul(T0, Math.sin(th) * Math.sin(ph) * rr)))); let e = false; if (bite) { const d = V.sub(p, bite[0]), l = V.len(d); if (l < bite[1]) { p = V.add(bite[0], V.mul(d, bite[1] / Math.max(l, 1e-6))); e = true; } } row.push(p); uv.push([i / nu, j / nv]); ea.push(e); } P.push(row); UV.push(uv); eaten.push(ea); }
  const o = M.obj(seed); M.grid(P, UV, MAT.FRUIT, o, 0, true, false, bite ? (i, j) => (eaten[i][j] && eaten[i + 1][j] && eaten[i + 1][j + 1] && eaten[i][j + 1] ? MAT.FLESH : MAT.FRUIT) : null);
  if (stalk) { const top = V.add(c, V.mul(U, r * 0.92 * 0.74)), bend = V.norm(V.add(U, V.mul(S0, 0.35))); M.tube([top, V.add(top, V.mul(U, r * 0.35)), V.add(top, V.mul(bend, r * 0.7))], [r * 0.08, r * 0.07, r * 0.06], { segs: 6, mat: MAT.STEM, obj: M.obj(seed, 1) }); }
}

// a galvanised watering can standing on the ground at (x, y, z), its spout turned by yaw
export function wateringCan(M, at, yaw = 0) {
  const f = [Math.cos(yaw), 0, Math.sin(yaw)], s = [-Math.sin(yaw), 0, Math.cos(yaw)], L = (x, y, z) => V.add(at, V.add(V.mul(f, x), V.add([0, y, 0], V.mul(s, z)))); const o = M.obj(0.4);
  const ys = [0, 1.4, 5, 18, 30, 35.5, 37.6, 38.6, 39.2], rs = [16.2, 17.6, 17.9, 18, 17.7, 17.1, 15.6, 9, 0.6]; M.tube(ys.map((y) => L(0, y, 0)), rs, { segs: 40, mat: MAT.ZINC, obj: o });
  const ring = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2; ring.push(L(Math.cos(a) * 16.4, 37.2, Math.sin(a) * 16.4)); } M.tube(ring, ring.map(() => 1.05), { segs: 8, mat: MAT.ZINC, obj: o });
  const hd = spline([[-17.2, 9, 0], [-24, 20, 0], [-23.5, 37, 0], [-14, 48.5, 0], [0, 49.5, 0], [9.5, 40.5, 0]].map((p) => L(...p)), 36); M.tube(hd, hd.map(() => 1.75), { segs: 10, mat: MAT.ZINC, obj: o });
  const sp = spline([[13.5, 8, 0], [27, 17.5, 0], [41, 28.5, 0], [52, 37, 0], [58, 41, 0]].map((p) => L(...p)), 30); M.tube(sp, sp.map((_, i) => lerp(3.5, 1.9, i / 30)), { segs: 12, mat: MAT.ZINC, obj: o });
  const tip = sp[sp.length - 1], d = V.norm(V.sub(tip, sp[sp.length - 3])); M.tube([0, 1.6, 3.4, 4.1, 4.35].map((k) => V.add(tip, V.mul(d, k))), [1.9, 3.6, 5.1, 5.2, 0.4], { segs: 18, mat: MAT.ZINC, obj: o });
  M.tube([L(15.5, 29, 0), L(26, 29.5, 0), L(37, 27, 0)], [0.85, 0.8, 0.8], { segs: 6, mat: MAT.ZINC, obj: o });
}

// a wicker basket standing at (x, y, z), open at the top, with a handle over it
export function basket(M, at, turn = 0) { const o = M.obj(0.5); const P = (r, y, a) => V.add(at, [Math.cos(a + turn) * r, y, Math.sin(a + turn) * r]);
  const ys = [0.5, 4, 8, 12, 16, 18.5], rs = [19.5, 22, 24, 25.6, 26.8, 27.4]; M.tube(ys.map((y) => V.add(at, [0, y, 0])), rs, { segs: 56, mat: MAT.WICKER, obj: o });
  M.tube([V.add(at, [0, 1.6, 0]), V.add(at, [0, 1.9, 0])], [20, 0.4], { segs: 40, mat: MAT.WICKER, obj: o });
  const rim = []; for (let i = 0; i <= 56; i++) rim.push(P(27.6, 19, (i / 56) * Math.PI * 2)); M.tube(rim, rim.map(() => 2.3), { segs: 10, mat: MAT.WICKER, obj: o });
  const hd = []; for (let i = 0; i <= 30; i++) { const a = (i / 30) * Math.PI; hd.push(V.add(at, [Math.cos(turn) * Math.cos(a) * 26.5, 19 + Math.sin(a) * 30, Math.sin(turn) * Math.cos(a) * 26.5])); } M.tube(hd, hd.map(() => 2.0), { segs: 10, mat: MAT.WICKER, obj: o });
}
// builds something, then scales what it added by k about the point `at`
export function scaled(M, at, k, build) { const c0 = M.count; build(); for (let t = c0; t < M.count; t++) for (let v = 0; v < 3; v++) for (let a = 0; a < 3; a++) { const i = t * 9 + v * 3 + a; M.p[i] = at[a] + (M.p[i] - at[a]) * k; } }
// where the picked apples lie in the basket: a layer of four, then three on top
export const BASKET_SLOTS = [[-10, 9.5, -4], [8, 9.5, -9], [10, 9.5, 8], [-7, 9.5, 11], [-1, 17, 0], [9, 18, 2], [-9, 18, 3]];
export const appleUp = (i) => { const R = rng(i * 17 + 3); return V.norm([R() - 0.5, 0.8 + R() * 0.4, R() - 0.5]); };
