import { useState } from 'react';
import { Link } from '../../components/navigation/Link';
import { SenseVideo } from '../../components/senses/SenseVideo';
import { SENSES, type SenseKey } from '../../data/senses';
import { sectionId } from '../../routing/views';
import { cx } from '../../lib/classes';

/**
 * The Five Senses, within Our Expertise: what Sagework looks at for each, beside the film of the
 * one chosen. The full scientific text and its references are in Knowledge (SensesExplainer).
 */
export function FiveSensesSection() {
  const [current, setCurrent] = useState<SenseKey>('sight');

  return (
    <section id={sectionId('about', 'five-senses')} className="anchor sec">
      <div className="wrap">
        <div className="head">
          <div>
            <p className="label">The Five Senses</p>
            <h2 className="d2">Designing for the way people experience places</h2>
          </div>
          <p>
            Sagework examines sensory conditions as part of human systems design, considering how
            they influence the experience and usability of environments.
          </p>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-center gap-[clamp(24px,5vw,80px)] max-lg:grid-cols-1">
          <div className="border-t border-line">
            {SENSES.map(({ key, name, considers }) => (
              <button
                key={key}
                className={cx(
                  'group relative grid w-full grid-cols-[minmax(84px,.42fr)_minmax(0,1fr)] items-baseline gap-x-5 gap-y-1 border-b border-line py-5 text-left text-ink-2',
                  // the line under the one chosen
                  'after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:origin-left after:bg-lime after:transition-transform after:duration-450 after:ease-soft',
                  key !== current && 'after:scale-x-0',
                )}
                aria-pressed={key === current}
                onClick={() => setCurrent(key)}
              >
                <span
                  className={cx(
                    'd3 m-0 transition-[color] group-hover:text-ink',
                    key === current ? 'text-ink' : 'text-muted',
                  )}
                >
                  {name}
                </span>
                <span>{considers}</span>
              </button>
            ))}
          </div>
          <SenseVideo key={current} sense={current} />
        </div>
        <div className="mt-[clamp(36px,4vw,64px)] flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <p className="lede m-0 text-ink">
            We assess sensory conditions in relation to the people, activities and operational
            requirements of each setting.
          </p>
          <Link to="knowledge" section="five-senses" className="ul">
            Supporting evidence <span className="arr">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
