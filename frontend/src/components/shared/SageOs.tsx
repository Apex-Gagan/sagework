import type { CSSProperties } from 'react';
import { SAGE_OS } from '../../data/sageOs';
import { useInView } from '../../lib/useInView';
import { ARRANGEMENTS, SCATTER } from './sageOsDots';

/**
 * The four stages as one set of dots brought into order: scattered, sorted into the three
 * domains, branching into options and, last, the Sagework leaf. When the row comes into view the
 * dots travel out from the first stage; pointing at a stage gathers its dots again.
 */
export function SageOs({ variant }: { variant: 'label' | 'detail' }) {
  const [ref, seen] = useInView<HTMLOListElement>(0.3);

  return (
    <ol className={seen ? 'osf seen' : 'osf'} ref={ref}>
      {SAGE_OS.map((stage, column) => (
        <li key={stage.name} style={{ '--col': column } as CSSProperties}>
          <svg viewBox="0 0 300 300" aria-hidden="true">
            {ARRANGEMENTS[column].map((dot, i) => (
              <circle
                key={i}
                className={dot.tone}
                r={dot.r}
                style={
                  {
                    '--i': i,
                    '--x': dot.x,
                    '--y': dot.y,
                    '--from-x': SCATTER[i].x,
                    '--from-y': SCATTER[i].y,
                  } as CSSProperties
                }
              />
            ))}
          </svg>
          <div>
            <h3 className="d3">{stage.name}</h3>
            <p>{stage[variant]}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
