import { SAGE_OS } from '../../data/sageOs';
import { cx } from '../../lib/classes';
import { useInView } from '../../lib/useInView';

/** The SAGE OS logo's three rings, from the client's logo file, in a box 224 across. */
const RINGS = [102.2, 58.6, 18];

/**
 * Where on each part its line sets out: Scan is the outer ring, Analyse the middle one, Generate the
 * inner one and Execute the centre.
 */
const STARTS = [
  [55.6, -85.8],
  [51.1, -28.7],
  [16.9, 6.2],
  [0, 0],
];

/**
 * How tall the drawing's box is, in the target's own units (it is 224 across). It is stretched over the
 * four cards, so the taller box of the longer texts keeps the target from outgrowing its column.
 */
const TALL = { label: 224, detail: 310 };

/** The lines, each bending to the height of its card's middle and running on to the card. */
const lines = (tall: number) =>
  STARTS.map(([x, y], i) => {
    const level = (i - 1.5) * tall * 0.256;
    const bend = x + Math.abs(level - y) * (i === 3 ? 0.48 : 1);
    return { x, y, path: `M${x} ${y}L${bend.toFixed(1)} ${level.toFixed(1)}H900` };
  });

/** The logo's target. `only`: one of its four parts in full colour, the others faint. */
function Target({ only }: { only?: number }) {
  const part = (i: number) => cx(`p${i}`, only !== undefined && only !== i && 'faint');
  return (
    <>
      {RINGS.map((r, i) => (
        <circle key={r} className={cx('ring', part(i))} r={r} />
      ))}
      {/* on its own, among faint rings, the centre is drawn larger so that it is seen */}
      <circle className={cx('core', part(3))} r={only === 3 ? 17 : 6.4} />
    </>
  );
}

/**
 * SAGE OS as its own logo: a target, read from the outside in. On wide screens a line runs from each
 * part of it to that step's card, and pointing at a card brings its part forward. Narrower screens
 * have no room for the lines, so there every card carries the target with its own part lit.
 */
export function SageOs({ variant }: { variant: 'label' | 'detail' }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.35);
  const tall = TALL[variant];
  return (
    <div ref={ref} className={cx('osf', seen && 'seen')}>
      <div className="osf-map" aria-hidden="true">
        <svg viewBox={`-112 ${-tall / 2} 224 ${tall}`} preserveAspectRatio="xMinYMid meet">
          <Target />
          {lines(tall).map(({ x, y, path }, i) => (
            <g key={path} className={`line p${i}`}>
              <path d={path} pathLength={1} />
              <circle cx={x} cy={y} r={i === 3 ? 0 : 3.4} />
            </g>
          ))}
        </svg>
      </div>
      <ol>
        {SAGE_OS.map((stage, i) => (
          <li key={stage.name} className={`p${i}`}>
            <svg viewBox="-112 -112 224 224" aria-hidden="true">
              <Target only={i} />
            </svg>
            <span className="no" aria-hidden="true">{`0${i + 1}`}</span>
            <div>
              <h3 className="d3">{stage.name}</h3>
              <p>{stage[variant]}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
