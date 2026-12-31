import type { CSSProperties } from 'react';
import { LEAF_PATH } from '../../data/leaf';
import { TRIAD } from '../../data/triad';
import { cx } from '../../lib/classes';
import { useInView } from '../../lib/useInView';

/** How far each leaf leans from upright, in degrees: one under each domain's words. */
const LEANS = [-50, 0, 50];
/** The leaf as it is traced leans to the right; this stands it upright on the foot of its stem. */
const UPRIGHT = 'rotate(-19) translate(-16.1 -447.6)';

/** The logo's three leaves, fanning from one stem. `only`: one in full colour, the others faint. */
function Fan({ only }: { only?: number }) {
  return (
    <svg viewBox="-432 -486 864 590" aria-hidden="true">
      <path className="stem" d="M0 0C-3 26 -5 48 -14 74" />
      {LEANS.map((lean, i) => (
        <g
          key={lean}
          className={cx('leaf', `l${i}`, only !== undefined && only !== i && 'faint')}
          style={{ '--lean': `${lean}deg` } as CSSProperties}
        >
          <path d={LEAF_PATH} transform={UPRIGHT} />
        </g>
      ))}
    </svg>
  );
}

/**
 * The SAGE Triad as its own logo: a leaf for each domain, joined in one stem. It opens as a single
 * leaf, which fans out into the three; pointing at a domain brings its leaf forward. On phones each
 * domain also carries the small logo with its own leaf lit. `long` adds what each domain covers.
 */
export function TriadLeaves({ variant }: { variant: 'short' | 'long' }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.4);
  return (
    <div className="triad">
      <ul>
        {TRIAD.map((domain, i) => (
          <li key={domain.name} className={`l${i}`}>
            <Fan only={i} />
            <div>
              <h3 className="d3">{domain.name}</h3>
              <p>{domain.phrase}</p>
              {variant === 'long' && <p className="detail">{domain.detail}</p>}
            </div>
          </li>
        ))}
      </ul>
      <div ref={ref} className={cx('triad-fan', seen && 'open')}>
        <Fan />
      </div>
    </div>
  );
}
