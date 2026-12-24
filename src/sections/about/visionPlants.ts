import type { Tone } from '../../components/shared/Flora';
import {
  bezier,
  leavesOn,
  lerp,
  round,
  SEED,
  taper,
  trace,
  type Branch,
  type Curve,
  type Leaf,
  type Point,
} from '../../components/shared/botany';

/** A drawing is WIDTH across and GROUND high; its roots run on for up to 70 more (.soil leaves room). */
export const WIDTH = 640;
export const GROUND = 270;

export interface Plant {
  branch: Branch;
  tone: Tone;
  /** Seconds before it starts to grow. */
  from: number;
}

const p = (x: number, y: number): Point => ({ x, y });

interface PlantOptions {
  stem: Curve;
  roots: Curve[];
  /** Thickness of the stem at the ground. */
  thick: number;
  leaf: number;
  spacing: number;
  first: number;
}

function grow({ stem, roots, thick, leaf, spacing, first }: PlantOptions): Branch {
  const base = Math.max(...roots.map((root) => root[3].y));
  const at = (y: number) => round(((base - y) / (base - stem[3].y)) * 100) / 100;
  return {
    wood: [
      taper(trace(stem, 40), (t) => lerp(thick, 1.4, t)),
      ...roots.map((root) => taper(trace(root, 14), (t) => lerp(thick * 0.72, 0.8, t))),
    ].join(''),
    leaves: leavesOn(stem, { leaf, spacing, first, at }),
  };
}

const seed = (x: number, y: number, angle: number, size: number, at = 0): Leaf => ({
  x,
  y,
  angle,
  scale: size / 100,
  shape: SEED,
  pale: false,
  at,
});

/** A taproot and a finer one either side of it. */
const rootsAt = (x: number, spread: number, depth: number): Curve[] => [
  [
    p(x, GROUND - 1),
    p(x + 2, GROUND + depth * 0.4),
    p(x - 4, GROUND + depth * 0.7),
    p(x + 1, GROUND + depth),
  ],
  [
    p(x, GROUND + 1),
    p(x - spread * 0.2, GROUND + depth * 0.4),
    p(x - spread * 0.6, GROUND + depth * 0.42),
    p(x - spread, GROUND + depth * 0.72),
  ],
  [
    p(x, GROUND + 1),
    p(x + spread * 0.2, GROUND + depth * 0.34),
    p(x + spread * 0.65, GROUND + depth * 0.36),
    p(x + spread, GROUND + depth * 0.6),
  ],
];

/** Where the grown plant carries its own seeds: along its last stretch, on short stalks. */
const CROWN: Curve = [p(546, GROUND), p(556, 200), p(530, 120), p(544, 58)];
const SEED_STALKS: Curve[] = [
  [p(542, 74), p(530, 62), p(520, 52), p(512, 34)],
  [p(544, 58), p(545, 44), p(546, 30), p(546, 16)],
  [p(543, 70), p(556, 60), p(568, 50), p(578, 36)],
];

/**
 * The mission: one seed of evidence becoming something people use and sustain, drawn as five stages
 * of one plant, left to right. The last has seeds of its own.
 */
export const MISSION: Plant[] = [
  { tone: 'amber', from: 0, branch: { wood: '', leaves: [seed(20, 304, -14, 38)] } },
  {
    tone: 'amber',
    from: 0.15,
    branch: { wood: '', leaves: [seed(118, 306, -14, 36)] },
  },
  {
    tone: 'sage',
    from: 0.2,
    branch: {
      wood: [
        taper(trace([p(138, 302), p(136, 262), p(140, 234), p(160, 240)], 24), (t) =>
          lerp(4, 2.4, t),
        ),
        taper(trace([p(136, 304), p(142, 312), p(134, 320), p(138, 334)], 12), (t) =>
          lerp(2.6, 0.8, t),
        ),
      ].join(''),
      leaves: [
        { x: 160, y: 240, angle: 52, scale: 0.27, shape: 0, pale: false, at: 0.9 },
        { x: 160, y: 240, angle: 82, scale: 0.24, shape: 2, pale: true, at: 0.9 },
      ],
    },
  },
  {
    tone: 'sage',
    from: 0.45,
    branch: grow({
      stem: [p(256, GROUND), p(259, 248), p(252, 228), p(256, 208)],
      roots: rootsAt(256, 20, 44),
      thick: 4,
      leaf: 44,
      spacing: 22,
      first: 0.5,
    }),
  },
  {
    tone: 'sage',
    from: 0.75,
    branch: grow({
      stem: [p(388, GROUND), p(394, 222), p(378, 184), p(388, 146)],
      roots: rootsAt(388, 32, 54),
      thick: 5.5,
      leaf: 58,
      spacing: 22,
      first: 0.26,
    }),
  },
  {
    tone: 'sage',
    from: 1.05,
    branch: withoutTip(
      grow({
        stem: CROWN,
        roots: rootsAt(546, 46, 66),
        thick: 7.5,
        leaf: 74,
        spacing: 22,
        first: 0.2,
      }),
    ),
  },
  {
    tone: 'amber',
    from: 1.6,
    branch: {
      wood: SEED_STALKS.map((stalk) => taper(trace(stalk, 10), (t) => lerp(2.2, 1.4, t))).join(''),
      leaves: SEED_STALKS.map((stalk, i) => {
        const { x, y } = bezier(stalk, 1);
        return seed(x, y, [-118, -90, -56][i], 27, 0.3);
      }),
    },
  },
];

function withoutTip({ wood, leaves }: Branch): Branch {
  return { wood, leaves: leaves.slice(0, -1) };
}

/**
 * The philosophy: people and organisations thriving together. Two plants from separate ground lean
 * into one arch, and their roots reach each other underneath.
 */
export const PHILOSOPHY: Plant[] = [
  {
    tone: 'sage',
    from: 0.5,
    branch: grow({
      stem: [p(196, GROUND), p(148, 176), p(176, 66), p(326, 44)],
      roots: [
        [p(196, 269), p(204, 312), p(262, 300), p(350, 330)],
        [p(195, 269), p(192, 292), p(176, 296), p(160, 318)],
        [p(196, 269), p(200, 290), p(212, 312), p(214, 332)],
      ],
      thick: 7,
      leaf: 66,
      spacing: 25,
      first: 0.16,
    }),
  },
  {
    tone: 'aqua',
    from: 0.5,
    branch: grow({
      stem: [p(446, GROUND), p(500, 184), p(466, 82), p(318, 58)],
      roots: [
        [p(446, 269), p(438, 310), p(380, 304), p(290, 326)],
        [p(447, 269), p(450, 290), p(468, 296), p(482, 320)],
        [p(446, 269), p(442, 290), p(432, 312), p(430, 334)],
      ],
      thick: 7,
      leaf: 66,
      spacing: 25,
      first: 0.16,
    }),
  },
];
