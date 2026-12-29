import { LEAF_PATH } from '../../data/leaf';

/**
 * The SAGE OS dots: one set of them, brought into order stage by stage in a box of 300 by 300.
 * They are placed in the leaf first; every earlier stage arranges the same dots, so that a dot keeps
 * its green, and its part in the leaf, all the way from the scatter.
 */
export interface Dot {
  x: number;
  y: number;
  r: number;
}

type Point = [number, number];

/** Its greens, light to dark, by its part in the leaf: --g0 to --g4 in sage-os.css. */
export type Green = 0 | 1 | 2 | 3 | 4;

interface LeafDot extends Dot {
  green: Green;
  /** The vein it sits on or nearest to, counted up the leaf from the stem; 0 is the stem itself. */
  vein: number;
  /** How far along that vein, 0 to 1. */
  along: number;
}

/** The same numbers every time, so that the page never shuffles. */
function seeded(seed: number) {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}

const between = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const apart = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** The point `t` along a quadratic curve. */
const bend = (a: Point, b: Point, c: Point, t: number): Point => between(between(a, b, t), between(b, c, t), t);

/** The logo's leaf, enlarged to fill the box: points along its line, from the stem round to its end. */
function outline(count: number): Point[] {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', LEAF_PATH);
  const length = path.getTotalLength();
  const scale = 288 / 464;
  return Array.from({ length: count }, (_, i): Point => {
    const { x, y } = path.getPointAtLength((length * i) / (count - 1));
    return [146 + (x - 109) * scale, 6 + y * scale];
  });
}

function inside([x, y]: Point, shape: Point[]) {
  let within = false;
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [xi, yi] = shape[i];
    const [xj, yj] = shape[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) within = !within;
  }
  return within;
}

/** Where the midrib leaves the stem, how it bends, and the tip it ends under. */
const RIB: [Point, Point, Point] = [[103, 226], [122, 128], [181, 28]];
const VEINS = 7;
/** Dots in a row of Analyse. */
const ACROSS = 10;

/** Execute: the leaf, its line, its midrib and the blade between, all in dots. */
function leaf(): LeafDot[] {
  const line = outline(400);
  // the blade is what the line goes round, closed where the logo leaves it open
  const blade = line.filter(([, y]) => y < 236);
  const rib = (t: number) => bend(...RIB, t);
  const dots: LeafDot[] = [];
  const free = (at: Point, room: number) => dots.every((dot) => apart([dot.x, dot.y], at) > room);

  /** The vein a point belongs to: veins rise from the midrib towards the leaf's edge. */
  const place = (at: Point) => {
    let best = 0;
    for (let t = 0; t <= 1; t += 0.02) if (apart(rib(t), at) < apart(rib(best), at)) best = t;
    const out = Math.min(1, apart(rib(best), at) / 46);
    return { vein: 1 + Math.min(VEINS - 1, Math.floor(Math.max(0, best - out * 0.12) * VEINS)), along: out };
  };

  // the line of the logo, evenly spaced: 40 dots, the stem's first
  const edge = outline(41);
  edge.forEach((at) => {
    const stem = at[1] > 236;
    dots.push({ x: at[0], y: at[1], r: stem ? 4.2 : 4.6, green: stem ? 4 : 3, ...(stem ? { vein: 0, along: (290 - at[1]) / 60 } : place(at)) });
  });
  // the midrib
  for (let i = 0; i < 14; i++) {
    const at = rib((i + 0.4) / 14.6);
    if (free(at, 8)) dots.push({ x: at[0], y: at[1], r: 3.9 - i * 0.07, green: 4, vein: 0, along: 0.35 + (i / 14) * 0.65 });
  }
  // the blade: rows along the veins, larger towards the midrib
  for (let row = 0; row < 15; row++) {
    const from = rib((row + 0.7) / 15.5);
    for (const side of [-1, 1]) {
      for (let step = 1; step < 9; step++) {
        const at: Point = [from[0] + side * step * 11.4, from[1] - step * (side < 0 ? 5.4 : 7.4)];
        if (!inside(at, blade) || !free(at, 9.6)) continue;
        dots.push({ x: at[0], y: at[1], r: 4.3 - step * 0.26, green: step < 2 ? 2 : step < 4 ? 1 : 0, ...place(at) });
      }
    }
  }
  // enough for even rows in Analyse: the smallest at the blade's edge are left out
  const spare = [...dots].sort((a, b) => a.r - b.r).slice(0, dots.length % ACROSS);
  // the stem's dots first, then up the leaf: the order they travel in
  return dots.filter((dot) => !spare.includes(dot)).sort((a, b) => a.vein - b.vein || a.along - b.along);
}

const LEAF = leaf();
const COUNT = LEAF.length;

/** Scan: everything that is there, in no order. */
function scatter(): Dot[] {
  const random = seeded(11);
  const dots: Dot[] = [];
  for (let room = 19; dots.length < COUNT; room *= 0.998) {
    const x = 12 + random() * 256;
    const y = 12 + random() * 276;
    if (dots.every((dot) => apart([dot.x, dot.y], [x, y]) > room)) dots.push({ x, y, r: 2.6 + random() * 3 });
  }
  return dots;
}

/** Analyse: sorted by their green into even rows, light to dark. */
function rows(): Dot[] {
  const down = COUNT / ACROSS;
  const gap = 256 / (ACROSS - 1);
  const order = LEAF.map((dot, i) => ({ i, green: dot.green, r: dot.r })).sort((a, b) => a.green - b.green || a.r - b.r);
  const dots: Dot[] = [];
  order.forEach(({ i }, place) => {
    const row = Math.floor(place / ACROSS);
    dots[i] = { x: 22 + (place % ACROSS) * gap, y: 150 + (row - (down - 1) / 2) * gap, r: LEAF[i].r };
  });
  return dots;
}

/** Generate: options branching from one stem, in the places the leaf's veins will take. */
function branches(): Dot[] {
  const dots: Dot[] = [];
  const stem = LEAF.flatMap((dot, i) => (dot.vein === 0 ? [i] : []));
  const spine = (t: number) => bend([120, 292], [132, 160], [172, 14], t);
  stem.forEach((i, n) => {
    const at = spine(n / (stem.length - 1));
    dots[i] = { x: at[0], y: at[1], r: LEAF[i].r };
  });
  for (let vein = 1; vein <= VEINS; vein++) {
    const members = LEAF.flatMap((dot, i) => (dot.vein === vein ? [i] : []));
    const sides = [members.filter((_, n) => n % 2 === 0), members.filter((_, n) => n % 2 === 1)];
    sides.forEach((side, s) => {
      const root = spine(0.16 + (vein - 1) * 0.112 + s * 0.05);
      const reach = (s ? 1 : -1) * (112 - vein * 7);
      side.forEach((i, n) => {
        const t = (n + 1) / side.length;
        const at = bend(root, [root[0] + reach * 0.55, root[1] - 4], [root[0] + reach, root[1] - 46], t);
        dots[i] = { x: at[0], y: at[1], r: LEAF[i].r };
      });
    });
  }
  return dots;
}

/** One arrangement of the same dots for each stage, in the order of SAGE_OS. */
export const ARRANGEMENTS: Dot[][] = [scatter(), rows(), branches(), LEAF];

export const GREENS: Green[] = LEAF.map(({ green }) => green);
