// small vector + mesh kit
export const V = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len: (a) => Math.hypot(a[0], a[1], a[2]), norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], rot: (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), d = V.dot(k, v) * (1 - c), x = V.cross(k, v); return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d]; } };
export const rng = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)); export const lerp = (a, b, t) => a + (b - a) * t; export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// when a smooth() ramp reaches y
export const unsmooth = (y) => 0.5 - Math.sin(Math.asin(1 - 2 * clamp(y)) / 3);
const hash = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const noise = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let u = x - X, v = y - Y, w = z - Z; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const L = lerp; return L(L(L(hash(X, Y, Z), hash(X + 1, Y, Z), u), L(hash(X, Y + 1, Z), hash(X + 1, Y + 1, Z), u), v), L(L(hash(X, Y, Z + 1), hash(X + 1, Y, Z + 1), u), L(hash(X, Y + 1, Z + 1), hash(X + 1, Y + 1, Z + 1), u), v), w); };
export const fbm = (x, y, z, o = 4) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * noise(x, y, z); x = x * 2.03 + 11.3; y = y * 2.03 + 5.1; z = z * 2.03 + 7.7; a *= 0.5; } return s; };
export const cells = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let f1 = 9, f2 = 9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const a = X + i, b = Y + j, c = Z + k; const d = Math.hypot(a + hash(a, b, c) - x, b + hash(a + 57, b, c) - y, c + hash(a, b + 91, c) - z); if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d; } return [f1, f2]; };
export const MAT = { SAGE: 0, AQUA: 1, AMBER: 2, BARK: 3, STEM: 4, SEED: 5, SOIL: 6, STONE: 7, GRASS: 8, ROOT: 9, ENAMEL: 10, FRUIT: 11, WICKER: 12, FLESH: 13, ZINC: 14, SKIN: 15, WING: 16, OLDBARK: 17, OLDROOT: 18, PLAIN: 19, TIMBER: 20, PHOTO: 21, STRANDS: 22 };

export class Mesh {
  constructor() { this.cap = 1 << 16; this.p = new Float32Array(this.cap * 9); this.n = new Float32Array(this.cap * 9); this.t = new Float32Array(this.cap * 6); this.m = new Uint32Array(this.cap); this.count = 0; this.objs = []; }
  obj(a, b = 0, c = 0, d = 0) { this.objs.push(a, b, c, d); return this.objs.length / 4 - 1; }
  room() { if (this.count < this.cap) return; this.cap *= 2; for (const k of ['p', 'n', 't', 'm']) { const o = this[k]; this[k] = new o.constructor(o.length * 2); this[k].set(o); } }
  // another mesh, as it is, into this one
  append(o) { const base = this.objs.length / 4; for (const v of o.objs) this.objs.push(v); while (this.count + o.count > this.cap) { this.cap *= 2; for (const k of ['p', 'n', 't', 'm']) { const a = this[k]; this[k] = new a.constructor(a.length * 2); this[k].set(a); } } this.p.set(o.p.subarray(0, o.count * 9), this.count * 9); this.n.set(o.n.subarray(0, o.count * 9), this.count * 9); this.t.set(o.t.subarray(0, o.count * 6), this.count * 6); for (let i = 0; i < o.count; i++) this.m[this.count + i] = o.m[i] + base * 4096; this.count += o.count; }
  // grid of points [nu+1][nv+1] with uvs; smooth normals from neighbours
  grid(P, UV, mat, obj, group = 0, wrap = false, flip = false, matAt = null) {
    const nu = P.length - 1, nv = P[0].length - 1, N = [];
    for (let i = 0; i <= nu; i++) { N.push([]); for (let j = 0; j <= nv; j++) { const jl = wrap ? (j + nv - 1) % nv : Math.max(0, j - 1), jr = wrap ? (j + 1) % nv : Math.min(nv, j + 1); let n = V.cross(V.sub(P[Math.min(nu, i + 1)][j], P[Math.max(0, i - 1)][j]), V.sub(P[i][jr], P[i][jl])); if (V.len(n) < 1e-9) n = i ? N[i - 1][j] : [0, 1, 0]; n = V.norm(n); N[i].push(flip ? V.mul(n, -1) : n); } }
    const base = (group << 8) | (obj << 12);
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const meta = base | (matAt ? matAt(i, j) : mat); this.tri(P[i][j], P[i + 1][j], P[i + 1][j + 1], N[i][j], N[i + 1][j], N[i + 1][j + 1], UV[i][j], UV[i + 1][j], UV[i + 1][j + 1], meta); this.tri(P[i][j], P[i + 1][j + 1], P[i][j + 1], N[i][j], N[i + 1][j + 1], N[i][j + 1], UV[i][j], UV[i + 1][j + 1], UV[i][j + 1], meta); }
  }
  tri(a, b, c, na, nb, nc, ta, tb, tc, meta) { this.room(); const k = this.count++; this.p.set(a, k * 9); this.p.set(b, k * 9 + 3); this.p.set(c, k * 9 + 6); this.n.set(na, k * 9); this.n.set(nb, k * 9 + 3); this.n.set(nc, k * 9 + 6); this.t.set(ta, k * 6); this.t.set(tb, k * 6 + 2); this.t.set(tc, k * 6 + 4); this.m[k] = meta; }
  // a tube along points with radius at each; rough adds ridges to thick wood
  tube(pts, radii, { segs = 10, mat = MAT.BARK, obj = 0, group = 0, rough = 0, seed = 0, start = 0 } = {}) {
    const P = [], UV = []; let T = V.norm(V.sub(pts[1], pts[0])); let S = V.norm(V.cross(T, Math.abs(T[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])); let along = start;
    for (let i = 0; i < pts.length; i++) { const t = V.norm(V.sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])); const ax = V.cross(T, t), s = V.len(ax); if (s > 1e-6) S = V.rot(S, V.mul(ax, 1 / s), Math.asin(clamp(s))); T = t; S = V.norm(V.sub(S, V.mul(T, V.dot(S, T)))); const B = V.cross(T, S); if (i) along += V.len(V.sub(pts[i], pts[i - 1])); const row = [], uv = [];
      for (let j = 0; j <= segs; j++) { const a = ((j % segs) / segs) * Math.PI * 2; let r = radii[i]; if (rough) { const rn = fbm(Math.cos(a) * 1.7 + seed, Math.sin(a) * 1.7, along * 0.02 + seed, 3), fine = Math.abs(noise(Math.cos(a) * 5 + seed, Math.sin(a) * 5, along * 0.06) - 0.5); r *= 1 + rough * ((rn - 0.45) * 1.6 + fine * 0.45); } row.push(V.add(pts[i], V.add(V.mul(S, Math.cos(a) * r), V.mul(B, Math.sin(a) * r)))); uv.push([along, j / segs]); }
      P.push(row); UV.push(uv); }
    this.grid(P, UV, mat, obj, group, true, false);
  }
  // one leaf: folded along the midrib, drooping towards the tip, margins rippled
  leaf(base, dir, face, { length, width = 0.44, fold = 0.32, curl = 0.7, twist = 0, ripple = 0.05, open = 1, shape = 0.74, tip = 1.35, mat, obj, group = 0, nu = 18, nv = 8, phase = 0 }) {
    let T = V.norm(dir); let S = V.norm(V.cross(T, face)); let N = V.cross(S, T); let c = base; const L = length * (0.12 + 0.88 * open); const f = lerp(1.42, fold, open), cu = lerp(-0.35, curl, open); const P = [], UV = [], step = L / nu;
    for (let i = 0; i <= nu; i++) { const u = i / nu; if (i) { const a = (cu * 1.6 * (0.3 + 0.9 * u)) / nu; T = V.rot(T, S, -a); N = V.cross(S, T); S = V.rot(S, T, twist / nu); N = V.cross(S, T); c = V.add(c, V.mul(T, step)); }
      const hw = Math.max(0.0008, Math.sin(Math.PI * Math.pow(u, shape)) ** tip * (1 - 0.12 * u)) * width * 0.5 * L + (u < 0.04 ? L * 0.004 : 0); const row = [], uv = [];
      for (let j = 0; j <= nv; j++) { const v = (j / nv) * 2 - 1, av = Math.abs(v); const lift = Math.sin(f) * av * hw * (1 - 0.25 * av) + ripple * L * av * av * Math.sin(u * 17 + phase + (v > 0 ? 1.9 : 0)) * Math.sin(Math.PI * u); row.push(V.add(c, V.add(V.mul(S, Math.cos(f) * v * hw), V.mul(N, lift)))); uv.push([u, v]); }
      P.push(row); UV.push(uv); }
    this.grid(P, UV, mat, obj, group, false, true);
  }
  // rounded lump: seeds, stones, clods
  blob(centre, axes, { mat, obj, group = 0, rough = 0, freq = 1, seed = 0, nu = 10, nv = 14, point = 0 }) {
    const P = [], UV = []; for (let i = 0; i <= nu; i++) { const row = [], uv = [], th = (i / nu) * Math.PI; for (let j = 0; j <= nv; j++) { const ph = ((j % nv) / nv) * Math.PI * 2; let d = [Math.cos(th), Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph)]; let k = 1 + (rough ? rough * (fbm(d[0] * freq + seed, d[1] * freq + seed, d[2] * freq, 3) - 0.45) * 2 : 0); const nar = 1 - point * Math.max(0, d[0]) ** 2 * 0.75; const q = V.add(centre, V.add(V.mul(axes[0], d[0] * k * (1 + point * 0.25 * Math.max(0, d[0]) ** 3)), V.add(V.mul(axes[1], d[1] * k * nar), V.mul(axes[2], d[2] * k * nar)))); row.push(q); uv.push([i / nu, j / nv]); } P.push(row); UV.push(uv); }
    this.grid(P, UV, mat, obj, group, true, false);
  }
}
// smooth curve through control points
export const spline = (c, n) => { const out = []; const g = (i) => c[clamp(i, 0, c.length - 1)]; for (let k = 0; k <= n; k++) { const x = (k / n) * (c.length - 1), i = Math.min(c.length - 2, Math.floor(x)), t = x - i, a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2); out.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (d[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * t * t + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * t * t * t))); } return out; };

// the first part of a line, ending exactly where the growth has got to
export const upTo = (pts, f) => { const x = clamp(f) * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(x)); return [...pts.slice(0, k + 1), V.lerp(pts[k], pts[k + 1], Math.max(0.02, x - k))]; };

export function buildBVH(mesh, nodeBase = 0, triBase = 0) {
  const n = mesh.count, p = mesh.p; const lo = new Float32Array(n * 3), hi = new Float32Array(n * 3), ce = new Float32Array(n * 3), idx = new Uint32Array(n);
  for (let i = 0; i < n; i++) { idx[i] = i; for (let k = 0; k < 3; k++) { const a = p[i * 9 + k], b = p[i * 9 + 3 + k], c = p[i * 9 + 6 + k]; lo[i * 3 + k] = Math.min(a, b, c); hi[i * 3 + k] = Math.max(a, b, c); ce[i * 3 + k] = (lo[i * 3 + k] + hi[i * 3 + k]) / 2; } }
  const F = new Float32Array(n * 2 * 8), I = new Uint32Array(F.buffer); let used = 1; const B = 14; const stack = [[0, 0, n]]; const bl = new Float64Array(B * 3), bh = new Float64Array(B * 3), bc = new Uint32Array(B);
  while (stack.length) { const [node, s, e] = stack.pop(); const L = [1e9, 1e9, 1e9], H = [-1e9, -1e9, -1e9], cl = [1e9, 1e9, 1e9], ch = [-1e9, -1e9, -1e9];
    for (let q = s; q < e; q++) { const i = idx[q] * 3; for (let k = 0; k < 3; k++) { if (lo[i + k] < L[k]) L[k] = lo[i + k]; if (hi[i + k] > H[k]) H[k] = hi[i + k]; if (ce[i + k] < cl[k]) cl[k] = ce[i + k]; if (ce[i + k] > ch[k]) ch[k] = ce[i + k]; } }
    F.set(L, node * 8); F.set(H, node * 8 + 4); const cnt = e - s; let best = Infinity, ax = -1, cut = 0; const area = (a, b, o) => { const x = b[o] - a[o], y = b[o + 1] - a[o + 1], z = b[o + 2] - a[o + 2]; return x * y + y * z + z * x; };
    if (cnt > 3) for (let k = 0; k < 3; k++) { const ext = ch[k] - cl[k]; if (ext < 1e-7) continue; const sc = B / ext; bl.fill(1e9); bh.fill(-1e9); bc.fill(0);
      for (let q = s; q < e; q++) { const i = idx[q] * 3; const b = Math.min(B - 1, ((ce[i + k] - cl[k]) * sc) | 0); bc[b]++; for (let m = 0; m < 3; m++) { if (lo[i + m] < bl[b * 3 + m]) bl[b * 3 + m] = lo[i + m]; if (hi[i + m] > bh[b * 3 + m]) bh[b * 3 + m] = hi[i + m]; } }
      const la = [], lc = []; const l = [1e9, 1e9, 1e9], h = [-1e9, -1e9, -1e9]; let c = 0; for (let b = 0; b < B - 1; b++) { c += bc[b]; for (let m = 0; m < 3; m++) { l[m] = Math.min(l[m], bl[b * 3 + m]); h[m] = Math.max(h[m], bh[b * 3 + m]); } la.push(c ? area(l, h, 0) : 0); lc.push(c); }
      l.fill(1e9); h.fill(-1e9); c = 0; for (let b = B - 1; b > 0; b--) { c += bc[b]; for (let m = 0; m < 3; m++) { l[m] = Math.min(l[m], bl[b * 3 + m]); h[m] = Math.max(h[m], bh[b * 3 + m]); } if (!c || !lc[b - 1]) continue; const cost = la[b - 1] * lc[b - 1] + area(l, h, 0) * c; if (cost < best) { best = cost; ax = k; cut = cl[k] + (b * ext) / B; } } }
    let mid = s; if (ax >= 0) { const parent = area(L, H, 0); if (cnt <= 6 && best > parent * cnt * 0.95) ax = -1; } if (ax >= 0) { let a = s, b = e - 1; while (a <= b) { if (ce[idx[a] * 3 + ax] < cut) a++; else { const t = idx[a]; idx[a] = idx[b]; idx[b] = t; b--; } } mid = a; if (mid === s || mid === e) mid = (s + e) >> 1; } else if (cnt > 8) mid = (s + e) >> 1;
    if (mid === s) { I[node * 8 + 3] = s + triBase; I[node * 8 + 7] = cnt; } else { const c = used; used += 2; I[node * 8 + 3] = c + nodeBase; I[node * 8 + 7] = 0; stack.push([c, s, mid], [c + 1, mid, e]); } }
  const tris = new Float32Array(n * 12), ti = new Uint32Array(tris.buffer), at = new Float32Array(n * 16);
  for (let q = 0; q < n; q++) { const i = idx[q], o = i * 9; for (let k = 0; k < 3; k++) { tris[q * 12 + k] = p[o + k]; tris[q * 12 + 4 + k] = p[o + 3 + k] - p[o + k]; tris[q * 12 + 8 + k] = p[o + 6 + k] - p[o + k]; } ti[q * 12 + 3] = mesh.m[i]; for (let v = 0; v < 3; v++) { for (let k = 0; k < 3; k++) at[q * 16 + v * 4 + k] = mesh.n[o + v * 3 + k]; at[q * 16 + v * 4 + 3] = mesh.t[i * 6 + v * 2]; at[q * 16 + 12 + v] = mesh.t[i * 6 + v * 2 + 1]; } }
  return { nodes: F.slice(0, used * 8), tris, attr: at, objs: new Float32Array(mesh.objs), count: n };
}
