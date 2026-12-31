import { V, MAT, lerp } from './mesh.js';
import * as B from './body.js';
// Small everyday people, seen from some way off: a body in a pose, dressed in plain clothes.
// Angles are in degrees. arms: [forwards, out, elbow]; legs: [hip forwards, knee, out, foot, toes out].

const SKIN = { deep: [0.200, 0.105, 0.060], warm: [0.300, 0.165, 0.098], light: [0.400, 0.235, 0.150] };
export const CLOTH = { forest: [0.095, 0.150, 0.022], sage: [0.300, 0.420, 0.110], teal: [0.050, 0.235, 0.190], amber: [0.640, 0.330, 0.040], sand: [0.560, 0.480, 0.360], cream: [0.700, 0.660, 0.570], slate: [0.085, 0.100, 0.110], denim: [0.090, 0.140, 0.200], white: [0.380, 0.370, 0.345] };
const HAIR = [0.020, 0.014, 0.011], GREY = [0.230, 0.220, 0.210];

export const POSES = {
  lead: { lean: [1, 2, 3, 5], twist: 6, stocky: 0.92, slim: 0.92, nod: 8, arms: [[14, 5, 10], [-20, 8, 18]], legs: [[-16, 18, 2, 20], [22, 5, 2, -6]] },
  child: { lean: [1, 2, 2, -4], twist: -8, stocky: 1.0, head: 1.34, leg: 0.9, arm: 0.9, nod: -12, arms: [[24, 9, 12], [-84, 2, 12]], legs: [[24, 8, 3, -4], [-16, 26, 3, 24]] },
  read: { lean: [-5, 3, 11, 18], nod: 26, stocky: 0.92, slim: 0.92, arms: [[24, 6, 78, -20], [24, 6, 78, -20]], legs: [[86, 80, 4, 0], [84, 92, 5, 0]] },
  eat: { lean: [4, 8, 10, 4], nod: 2, stocky: 0.92, slim: 0.92, arms: [[24, 9, 62, -8], [34, 12, 54, -4]], legs: [[86, 88, 5, 0], [84, 98, 7, 0]] },
  talk: { lean: [2, 5, 7, 2], nod: 0, stocky: 0.98, arms: [[22, 12, 66, -8], [30, 16, 92, 0]], legs: [[86, 92, 6, 0], [86, 84, 6, 0]] },
  tend: { lean: [16, 26, 32, 34], nod: 22, stocky: 0.92, slim: 0.92, arms: [[30, 5, 16], [44, 8, 14]], legs: [[14, 20, 5, 0], [-4, 12, 5, 4]] },
};
const seated = (pose) => POSES[pose].legs[0][0] > 60;

/** Where a figure's palms are, without drawing it: to put a cup, a book or another hand there. */
export const palms = ({ pose, h, at, yaw = 0 }) => { const { J } = B.skeleton(POSES[pose]), W = { h, yaw: (yaw * Math.PI) / 180, at }; return [B.place(J.palm1, W), B.place(J['palm-1'], W)]; };

/** One person. at: [x, y of what they stand on, z]; yaw: 0 looks right, 90 at us, 180 left. */
export function person(M, { pose, h, at, yaw = 0, skin = 'warm', top, bottom, hair = 'short', old = false, bare = false, shoes = CLOTH.white }) {
  const S = B.skeleton(POSES[pose]), J = S.J, C = B.body(S), W = { h, yaw: (yaw * Math.PI) / 180, at }, hd = S.p.head;
  const add = (part, a, b, ra, rb) => C.push({ a, b, ra, rb, ta: 0, tb: 1, part });
  const on = (x, y) => V.add(J.skull, V.add(V.mul(J.fwd, x * hd), V.mul(J.headDir, y * hd)));
  // hair: a cap set back from the face, and how it is worn
  add('hair', on(-0.021, 0.028), on(-0.006, 0.040), 0.051 * hd, 0.046 * hd); add('hair', on(-0.030, 0.006), on(-0.026, -0.020), 0.040 * hd, 0.030 * hd);
  if (hair === 'bun') add('hair', on(-0.074, 0.030), on(-0.082, 0.034), 0.023 * hd, 0.022 * hd);
  if (hair === 'long') { add('hair', on(-0.036, -0.004), on(-0.044, -0.070), 0.040 * hd, 0.034 * hd); add('hair', on(-0.044, -0.070), on(-0.050, -0.128), 0.034 * hd, 0.018 * hd); }
  if (hair === 'tail') { add('hair', on(-0.066, 0.022), on(-0.090, -0.020), 0.018 * hd, 0.018 * hd); add('hair', on(-0.090, -0.020), on(-0.086, -0.088), 0.018 * hd, 0.008 * hd); }
  // clothes hang a little clear of the body: straight trousers, and a top that falls over the hips to a level hem
  const sit = seated(pose), hem = sit ? 0.42 : 0.40, mid = V.lerp(J.hip1, J['hip-1'], 0.5);
  for (const s of [1, -1]) { const hip = J['hip' + s], kn = J['knee' + s], an = J['ankle' + s]; add('leg', hip, kn, 0.054, 0.041); add('leg', kn, V.lerp(kn, an, 0.86), 0.039, 0.035); add('top', V.add(J.waist, [0, 0, s * 0.022]), V.add(V.lerp(hip, kn, hem * 0.55), [0, 0, 0]), 0.056, 0.063); }
  if (!sit) add('top', J.waist, V.add(mid, [0, -0.085, 0]), 0.058, 0.074);
  // relaxed hands: the fingers together, a little bent
  for (const s of [1, -1]) { const hd = J['handDir' + s], pa = J['palm' + s], bend = Math.abs(hd[1]) < 0.7 ? [0, -1, 0] : [1, 0, 0], a = V.add(pa, V.mul(hd, 0.020)), b = V.add(a, V.mul(V.norm(V.add(hd, V.mul(bend, 0.55))), 0.026)); add('hand', pa, a, 0.0135, 0.0115); add('hand', a, b, 0.0112, 0.0070); add('hand', V.add(pa, V.mul(hd, -0.012)), V.add(pa, V.add(V.mul(hd, 0.014), V.mul(bend, 0.018))), 0.0070, 0.0050); }
  const all = B.grown(C, 9, W).filter((q) => q.part !== 'carve').map((q) => (q.part === 'arm' && q.ta >= 0.75 ? { ...q, part: 'fore' } : q)), k = h * 0.030, tone = SKIN[skin];
  const mesh = (only, colour, kind, inflate, step, { k: soft = k, bump = 0, more = [] } = {}) => B.skin(M, [...all, ...more], { only: [...only, ...(more.length ? ['carve'] : [])], k: soft, step: h * step, inset: -h * inflate || 1e-6, bump, mat: MAT.PLAIN, obj: M.obj(...colour, kind) });
  mesh(['neck', 'head', 'face', 'cheek', 'lid'], tone, 1, 0, 0.0040 * Math.max(1, hd * 0.9)); mesh(bare ? ['fore', 'hand'] : ['hand'], tone, 1, 0, 0.0050, { k: h * 0.012 });
  mesh(['hair'], old ? GREY : HAIR, 2, 0, 0.0042, { bump: h * 0.009 });
  mesh(['foot'], shoes, 0, 0.0040, 0.0050, { k: h * 0.02 }); mesh(['leg'], bottom, 0, 0.0030, 0.0070, { k: h * 0.018, bump: h * 0.006 });
  // standing, the hem is cut level by a very large ball below it
  const cut = sit ? [] : (() => { const at0 = B.place(V.add(mid, [0, -0.098, 0]), W), big = h * 2.4, c = [at0[0], at0[1] - big, at0[2]]; return [{ a: c, b: V.add(c, [0, 0.01, 0]), ra: big, rb: big, part: 'carve', ta: 0, tb: 1 }]; })();
  mesh(['torso', 'top'], top, 0, 0.0085, 0.0068, { k: h * 0.040, bump: h * 0.006, more: cut }); mesh(bare ? ['arm'] : ['arm', 'fore'], top, 0, 0.0080, 0.0064, { bump: h * 0.005 });
  const palm = (s) => B.place(J['palm' + s], W); return { palm, eye: B.place(J.skull, W) };
}
