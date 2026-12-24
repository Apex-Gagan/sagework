import {
  bezier,
  leavesOn,
  lerp,
  taper,
  trace,
  type Branch,
  type Curve,
  type Point,
} from './botany';

export interface Tree {
  width: number;
  height: number;
  branches: Branch[];
}

interface TreeOptions {
  width: number;
  height: number;
  /** Where each branch ends. */
  tips: Point[];
  /** Height of the trunk, from the ground to where the branches part. */
  trunk: number;
  /** Thickness of a strand at the base. */
  strand: number;
  /** Length of the longest leaves. */
  leaf: number;
  /** Distance along a branch from one leaf to the next, so a short branch is no denser. */
  spacing: number;
}

/**
 * The drawing for the SAGE Triad: a tree with one branch for each domain. Three strands start at
 * separate roots, wind round each other as a single trunk, then part into three leafy branches.
 * The first branch goes left, the second straight up, the third right.
 */
export function growTree(options: TreeOptions): Tree {
  const { width, height, tips, trunk, strand, leaf, spacing } = options;
  const centre = width / 2;
  const rootDepth = height * 0.1;
  const ground = height - rootDepth;

  const branches = tips.map((tip, index): Branch => {
    const side = Math.sign(tip.x - centre);
    // the outer two part from the trunk one after the other, not from one point
    const fork = ground - trunk * (index === 0 ? 0.82 : index === 1 ? 1.1 : 1);
    const twist = (y: number) => {
      const climbed = (ground - y) / (ground - fork);
      const loosen = 1 - climbed ** 4;
      return (
        centre + Math.sin(climbed * Math.PI * 2.3 + (index * Math.PI * 2) / 3) * strand * loosen
      );
    };
    const root: Point = { x: centre + (index - 1) * (strand * 5 + 12), y: height - 2 };
    const start: Point = { x: twist(fork), y: fork };
    const rise = fork - tip.y;
    const spread = tip.x - start.x;
    const curve: Curve = side
      ? [
          start,
          { x: start.x + spread * 0.12, y: fork - rise * 0.42 },
          { x: tip.x - spread * 0.06, y: fork - rise * 0.2 },
          tip,
        ]
      : [
          start,
          { x: centre + 14, y: fork - rise * 0.33 },
          { x: centre - 16, y: fork - rise * 0.66 },
          tip,
        ];

    const rootLine = Array.from({ length: 12 }, (_, i) =>
      bezier(
        [
          root,
          { x: lerp(root.x, centre, 0.7), y: height - rootDepth * 0.35 },
          { x: twist(ground), y: ground + rootDepth * 0.5 },
          { x: twist(ground), y: ground },
        ],
        i / 12,
      ),
    );
    const trunkLine = Array.from({ length: 40 }, (_, i) => {
      const y = lerp(ground, fork, i / 40);
      return { x: twist(y), y };
    });
    const branchLine = trace(curve, 48);
    const line = [...rootLine, ...trunkLine, ...branchLine];

    const leaves = leavesOn(curve, {
      leaf,
      spacing,
      first: side ? 0.3 : 0.22,
      at: (y) => (height - y) / height,
    });

    return {
      wood: taper(line, (t) =>
        t < 0.12 ? lerp(1.5, strand, t / 0.12) : lerp(strand, 1.6, (t - 0.12) / 0.88),
      ),
      leaves,
    };
  });

  return { width, height, branches };
}
