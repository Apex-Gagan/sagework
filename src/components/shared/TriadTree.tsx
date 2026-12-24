import { TRIAD } from '../../data/triad';
import { useInView } from '../../lib/useInView';
import { BranchDrawing, LeafDrawing, type Tone } from './Flora';
import { growTree, type Tree } from './growTree';

/** Wide enough for a domain over each branch. */
const WIDE = growTree({
  width: 1312,
  height: 620,
  tips: [
    { x: 226, y: 104 },
    { x: 656, y: 104 },
    { x: 1086, y: 104 },
  ],
  trunk: 150,
  strand: 15,
  leaf: 122,
  spacing: 34,
});

/** Phones: the tree alone, with the domains listed under it. */
const NARROW = growTree({
  width: 360,
  height: 400,
  tips: [
    { x: 62, y: 82 },
    { x: 180, y: 56 },
    { x: 298, y: 82 },
  ],
  trunk: 104,
  strand: 7.5,
  leaf: 58,
  spacing: 19,
});

const TONES: Tone[] = ['sage', 'aqua', 'amber'];

/**
 * The three domains as the branches of one tree. It grows from the root when it comes into view;
 * pointing at a domain, or at its branch, brings that branch forward. `long` adds what each covers.
 */
export function TriadTree({ variant }: { variant: 'short' | 'long' }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.3);

  return (
    <div className={seen ? 'tree flora seen' : 'tree flora'} ref={ref}>
      <ul>
        {TRIAD.map((domain, i) => (
          <li key={domain.name} className={TONES[i]}>
            <svg viewBox="-12 -24 114 48" aria-hidden="true">
              <LeafDrawing shape={1} />
            </svg>
            <div>
              <h3 className="d3">{domain.name}</h3>
              <p>{domain.phrase}</p>
              {variant === 'long' && <p className="grey">{domain.detail}</p>}
            </div>
          </li>
        ))}
      </ul>
      <TreeDrawing tree={WIDE} className="tree-wide" />
      <TreeDrawing tree={NARROW} className="tree-narrow" />
    </div>
  );
}

function TreeDrawing({ tree, className }: { tree: Tree; className: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${tree.width} ${tree.height}`} aria-hidden="true">
      {tree.branches.map((branch, i) => (
        <BranchDrawing key={i} branch={branch} tone={TONES[i]} />
      ))}
    </svg>
  );
}
