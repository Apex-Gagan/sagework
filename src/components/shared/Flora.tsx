import type { CSSProperties } from 'react';
import { LEAF_SHAPES, type Branch, type Leaf } from './botany';

/** The site's plant colours; see .flora in site.css. */
export type Tone = 'sage' | 'aqua' | 'amber';

interface BranchDrawingProps {
  branch: Branch;
  tone: Tone;
  /** Seconds before it starts to grow. */
  from?: number;
}

/** A stem and its leaves, inside an SVG. It grows once an element around it is `.flora.seen`. */
export function BranchDrawing({ branch: { wood, leaves }, tone, from = 0 }: BranchDrawingProps) {
  return (
    <g className={`branch ${tone}`} style={from ? ({ '--from': `${from}s` } as CSSProperties) : {}}>
      {wood && <path className="wood" d={wood} />}
      {leaves.map((leaf, i) => (
        <g key={i} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.angle})`}>
          <g className={leaf.pale ? 'leaf pale' : 'leaf'} style={leafStyle(leaf)}>
            <LeafDrawing shape={leaf.shape} />
          </g>
        </g>
      ))}
    </g>
  );
}

const leafStyle = ({ scale, at }: Leaf) => ({ '--size': scale, '--at': at }) as CSSProperties;

/** One leaf, 100 units long, pointing right from 0,0. */
export function LeafDrawing({ shape }: { shape: number }) {
  const { upper, lower, midrib, veins } = LEAF_SHAPES[shape];
  return (
    <>
      <path className="lit" d={upper} />
      <path className="shaded" d={lower} />
      {veins && <path className="veins" d={veins} />}
      <path className="midrib" d={midrib} />
    </>
  );
}
