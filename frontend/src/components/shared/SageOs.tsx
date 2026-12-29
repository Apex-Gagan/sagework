import { useEffect, useState, type CSSProperties } from 'react';
import { SAGE_OS } from '../../data/sageOs';
import { cx } from '../../lib/classes';
import { useInView } from '../../lib/useInView';
import { ARRANGEMENTS, GREENS } from './sageOsDots';

/** A dot's journey from one stage to the next, and how long after the first the last one leaves. */
const HOP = 1700;
const FILE = 800;
/** How far apart the drawings are in their own units: 300 wide, and the gap between two columns. */
const PITCH = 324;
/** The height the dotted route runs at, from one drawing to the next. */
const ROUTE = 150;

/** All four side by side; narrower screens stack them (sage-os.css). */
const IN_ROW = '(min-width: 901px)';

/** The route's own small dots, from just after one drawing to just before the next. */
const ROUTES = ARRANGEMENTS.slice(1).map((next, k) => {
  const near = (dots: { x: number; y: number }[]) => dots.filter(({ y }) => Math.abs(y - ROUTE) < 34);
  const from = Math.max(...near(ARRANGEMENTS[k]).map(({ x }) => x)) + 15;
  const to = PITCH + Math.min(...near(next).map(({ x }) => x)) - 15;
  const steps = Math.max(1, Math.round((to - from) / 9));
  return Array.from({ length: steps + 1 }, (_, i) => from + ((to - from) * i) / steps);
});

/** One stage: its drawing, its name and what happens in it. */
function Stage({ column, text, together }: { column: number; text: string; together: boolean | null }) {
  const [ref, reached] = useInView<HTMLLIElement>(0.5);
  const [settled, setSettled] = useState(false);
  const started = together ?? reached;

  useEffect(() => {
    if (!started) return;
    const timer = setTimeout(() => setSettled(true), HOP * (SAGE_OS.length - 1) + FILE);
    return () => clearTimeout(timer);
  }, [started]);

  const dots = ARRANGEMENTS[column];
  return (
    <li ref={ref} className={cx(`os-${column}`, started && (settled ? 'settled' : 'going'))}>
      <svg viewBox="0 0 300 300" aria-hidden="true">
        {ROUTES[column]?.map((x, i) => (
          <circle
            key={`route-${i}`}
            className="route"
            cx={x}
            cy={ROUTE}
            r={1.7}
            style={{ '--wait': `${HOP * column + 500 + i * 70}ms` } as CSSProperties}
          />
        ))}
        {dots.map((dot, i) => {
          // where the dot is at each stage up to this one; the scatter turned over, for Scan
          const past = ARRANGEMENTS.slice(0, column + 1).map((stage) => stage[i]);
          const last = column ? past[column - 1] : { x: dot.y, y: dot.x };
          return (
            <circle
              key={i}
              className={`dot g${GREENS[i]}`}
              r={dot.r.toFixed(2)}
              style={
                {
                  '--wait': `${Math.round((i / dots.length) * FILE)}ms`,
                  '--x': dot.x.toFixed(1),
                  '--y': dot.y.toFixed(1),
                  '--lx': last.x.toFixed(1),
                  '--ly': last.y.toFixed(1),
                  ...Object.fromEntries(
                    past.flatMap(({ x, y }, k) => [
                      [`--x${k}`, x.toFixed(1)],
                      [`--y${k}`, y.toFixed(1)],
                    ]),
                  ),
                } as CSSProperties
              }
            />
          );
        })}
      </svg>
      <div>
        <h3 className="d3">{SAGE_OS[column].name}</h3>
        <p>{text}</p>
      </div>
    </li>
  );
}

/**
 * The four stages as one set of dots brought into order, in the greens they keep throughout:
 * scattered, sorted into rows, branching from a stem and, last, the Sagework leaf. When the row comes
 * into view the dots set out from the scatter and file along a dotted route from stage to stage; at
 * each, one set stays and the rest go on. Where the drawings do not stand in one row, each passes
 * through the stages before its own when it is reached. Pointing at one arranges its dots again.
 */
export function SageOs({ variant }: { variant: 'label' | 'detail' }) {
  const [ref, seen] = useInView<HTMLOListElement>(0.3);
  const [inRow, setInRow] = useState(() => window.matchMedia(IN_ROW).matches);

  useEffect(() => {
    const query = window.matchMedia(IN_ROW);
    const change = () => setInRow(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);

  return (
    <ol className="osf" ref={ref} style={{ '--hop': `${HOP}ms` } as CSSProperties}>
      {SAGE_OS.map((stage, column) => (
        <Stage key={stage.name} column={column} text={stage[variant]} together={inRow ? seen : null} />
      ))}
    </ol>
  );
}
