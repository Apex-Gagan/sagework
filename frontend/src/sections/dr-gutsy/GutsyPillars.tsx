import { useState, type CSSProperties } from 'react';
import { useInView } from '../../lib/useInView';
import { cx } from '../../lib/classes';
import { sectionId } from '../../routing/views';

/** From the 28 Sep 2026 pilot deck, Decision 03: Pillars. */
const PILLARS = [
  { name: 'Biology', line: 'What is happening inside the body.', colour: 'var(--color-lime)', cx: 142, cy: 142, tx: 104, ty: 118 },
  { name: 'Environment', line: 'What surrounds and signals the body.', colour: 'var(--color-aqua)', cx: 258, cy: 142, tx: 296, ty: 118 },
  { name: 'Behaviour', line: 'What we practice repeatedly.', colour: 'var(--color-amber)', cx: 200, cy: 242, tx: 200, ty: 300 },
];

/**
 * The three ways of knowing behind Dr Shruti Pai's practice, as three overlapping circles: health
 * is where they meet. Pointing at a pillar brings its circle forward.
 */
export function GutsyPillars() {
  const [ref, seen] = useInView<HTMLDivElement>(0.3);
  const [lit, setLit] = useState<number | null>(null);

  return (
    <section id={sectionId('drgutsy', 'pillars')} className="anchor sec bg-paper">
      <div className="wrap two items-center">
        <div className="col-[1/span_5]">
          <p className="label">Three ways of knowing</p>
          <h2 className="d2">
            <span className="mb-3 block font-body text-[clamp(1.05rem,1.4vw,1.3rem)] leading-snug font-normal tracking-normal text-ink-2">
              Not simply knowing more about health.
            </span>
            Understanding enough to live it.
          </h2>
          <p className="lede">
            Health is not created by one food, one hormone, one supplement or one habit. It emerges
            from the relationship between biology, environment and behaviour.
          </p>
        </div>
        <div className="col-[7/span_6] max-lg:mt-6" ref={ref}>
          <svg
            className={cx('venn mx-auto block w-full max-w-[420px]', seen && 'venn-in', !seen && 'opacity-0')}
            viewBox="0 0 400 390"
            role="img"
            aria-label="Biology, environment and behaviour overlap; health is where all three meet."
          >
            {PILLARS.map(({ name, colour, cx: x, cy: y, tx, ty }, index) => (
              <g key={name} className={cx(lit === index && 'on')} style={{ '--i': index } as CSSProperties}>
                <circle cx={x} cy={y} r={116} style={{ fill: colour, stroke: colour }} />
                <text x={tx} y={ty} textAnchor="middle" fontSize="19">
                  {name}
                </text>
              </g>
            ))}
            <text className="hub" x={200} y={180} textAnchor="middle">
              HEALTH
            </text>
          </svg>
          <ul className="mt-8 grid list-none grid-cols-3 gap-4 p-0 max-sm:grid-cols-1">
            {PILLARS.map(({ name, line, colour }, index) => (
              <li
                key={name}
                className="rounded-card bg-white p-5 transition-transform duration-400 ease-soft hover:-translate-y-1"
                onPointerEnter={() => setLit(index)}
                onPointerLeave={() => setLit(null)}
              >
                <span className="mb-3 block size-3 rounded-full" style={{ background: colour }} aria-hidden="true" />
                <h3 className="h4 mb-1.5">{name}</h3>
                <p className="m-0 text-[.95rem] text-ink-2">{line}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
