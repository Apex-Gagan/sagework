/** What the site's plant drawings are made of: leaves, seeds and stems that thin towards the tip. */
export interface Point {
  x: number;
  y: number;
}

/** The four points of a Bézier curve. */
export type Curve = [Point, Point, Point, Point];

export interface Leaf {
  x: number;
  y: number;
  /** Which way it points, in degrees; 0 is to the right. */
  angle: number;
  scale: number;
  /** Which of LEAF_SHAPES. */
  shape: number;
  /** A paler leaf, as if further back. */
  pale: boolean;
  /** When it opens as the plant grows, from 0 (base) to 1 (top). */
  at: number;
}

export interface Branch {
  wood: string;
  leaves: Leaf[];
}

export const round = (n: number) => Math.round(n * 10) / 10;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const degrees = (radians: number) => (radians * 180) / Math.PI;

/** Half a leaf's width at `t` along it: fullest before the middle, drawn out to a point. */
const halfWidth = (t: number, fullness: number) => fullness * Math.sin(Math.PI * t ** 0.82) ** 0.86;

/** A leaf 100 long from its base at 0,0: its two halves, either side of the midrib, and its veins. */
function leafShape(bend: number) {
  const half = outline(bend, 21);
  const sideVeins = [0.16, 0.29, 0.42, 0.55, 0.68].flatMap((t) =>
    [1, -1].map((side) => {
      const end = t + 0.17;
      return `M${half.at(t, 0)}Q${round((t + 0.1) * 100)} ${round(half.rib(t + 0.1) + side * halfWidth(t, 21) * 0.36)} ${round(end * 100)} ${round(half.rib(end) + side * halfWidth(end, 21) * 0.8)}`;
    }),
  );
  return { ...half.shape, midrib: `M-9 0L0 0${half.line(0, 16)}`, veins: sideVeins.join('') };
}

/** A seed, 100 long like a leaf but plump, with a crease in place of a midrib. */
function seedShape() {
  const half = outline(0, 33);
  return { ...half.shape, midrib: `M22 0${half.line(4, 12)}`, veins: '' };
}

function outline(bend: number, fullness: number) {
  const steps = Array.from({ length: 17 }, (_, i) => i / 16);
  const rib = (t: number) => bend * Math.sin(Math.PI * t);
  const at = (t: number, side: number) =>
    `${round(t * 100)} ${round(rib(t) + side * halfWidth(t, fullness))}`;
  const line = (from: number, to: number) =>
    steps
      .slice(from, to)
      .map((t) => `L${at(t, 0)}`)
      .join('');
  const ribLine = [...steps].reverse().map((t) => `L${at(t, 0)}`);
  const half = (side: 1 | -1) =>
    `M0 0${steps.map((t) => `L${at(t, side)}`).join('')}${ribLine.join('')}Z`;
  return { rib, at, line, shape: { upper: half(-1), lower: half(1) } };
}

/** Bent one way, straight, bent the other way; then the seed. */
export const LEAF_SHAPES = [leafShape(-7), leafShape(0), leafShape(7), seedShape()];
export const SEED = 3;

export const bezier = (p: Curve, t: number): Point => {
  const u = 1 - t;
  const mix = (k: 'x' | 'y') =>
    u ** 3 * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t ** 3 * p[3][k];
  return { x: mix('x'), y: mix('y') };
};

export const trace = (curve: Curve, steps: number) =>
  Array.from({ length: steps + 1 }, (_, i) => bezier(curve, i / steps));

export const lengthOf = (points: Point[]) =>
  points.reduce(
    (sum, point, i) =>
      i ? sum + Math.hypot(point.x - points[i - 1].x, point.y - points[i - 1].y) : 0,
    0,
  );

/** A line through the points, `widthAt(t)` thick at `t` along it, as a closed shape. */
export function taper(points: Point[], widthAt: (t: number) => number) {
  const sides = points.map((point, i) => {
    const before = points[Math.max(0, i - 1)];
    const after = points[Math.min(points.length - 1, i + 1)];
    const length = Math.hypot(after.x - before.x, after.y - before.y) || 1;
    const half = widthAt(i / (points.length - 1)) / 2;
    const nx = (-(after.y - before.y) / length) * half;
    const ny = ((after.x - before.x) / length) * half;
    return [
      `${round(point.x + nx)} ${round(point.y + ny)}`,
      `${round(point.x - nx)} ${round(point.y - ny)}`,
    ];
  });
  return `M${sides.map(([a]) => a).join('L')}L${[...sides]
    .reverse()
    .map(([, b]) => b)
    .join('L')}Z`;
}

interface LeavesOptions {
  /** Length of the longest leaves. */
  leaf: number;
  /** Distance along the stem from one leaf to the next, so a short stem is no denser. */
  spacing: number;
  /** How far along the stem the first leaf is, from 0 to 1. */
  first: number;
  /** When a leaf at this height opens. */
  at: (y: number) => number;
}

/** Leaves on either side of a stem in turn, closer to it towards the tip, and one at the tip. */
export function leavesOn(curve: Curve, { leaf, spacing, first, at }: LeavesOptions): Leaf[] {
  const leafAt = (t: number, offset: number, size: number, i: number): Leaf => {
    const { x, y } = bezier(curve, t);
    const next = bezier(curve, Math.min(1, t + 0.01));
    const last = bezier(curve, Math.min(1, t + 0.01) - 0.02);
    return {
      x: round(x),
      y: round(y),
      angle: round(degrees(Math.atan2(next.y - last.y, next.x - last.x)) + offset),
      scale: round((size / 100) * 100) / 100,
      shape: offset === 0 ? 1 : offset > 0 ? 0 : 2,
      pale: i % 4 === 2,
      at: at(y),
    };
  };
  const count = Math.round((lengthOf(trace(curve, 48)) * (0.96 - first)) / spacing);
  const leaves = Array.from({ length: count }, (_, i) => {
    const along = i / count;
    const turn = i % 2 ? 1 : -1;
    // fullest a third of the way up
    const size = leaf * (0.72 + 0.28 * Math.sin(Math.PI * (0.18 + along * 0.8)));
    return leafAt(lerp(first, 0.96, along), turn * lerp(62, 36, along), size, i);
  });
  return [...leaves, leafAt(1, 0, leaf * 0.86, 0)];
}
