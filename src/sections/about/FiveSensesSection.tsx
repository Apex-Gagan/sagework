import { useState } from 'react';
import { Link } from '../../components/navigation/Link';
import { SenseVideo } from '../../components/senses/SenseVideo';
import { SENSES, type SenseKey } from '../../data/senses';
import { sectionId } from '../../routing/views';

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
        <div className="lens">
          <div className="lens-senses">
            {SENSES.map(({ key, name, considers }) => (
              <button
                key={key}
                className={key === current ? 'on' : undefined}
                aria-pressed={key === current}
                onClick={() => setCurrent(key)}
              >
                <span className="d3">{name}</span>
                <span>{considers}</span>
              </button>
            ))}
          </div>
          <SenseVideo key={current} sense={current} />
        </div>
        <div className="lens-foot">
          <p className="lede">
            We assess sensory conditions in relation to the people, activities and operational
            requirements of each setting.
          </p>
          <div className="row">
            <Link to="knowledge" section="white-papers" className="ul">
              White Paper 02: The Biology of the Five Senses <span className="arr">→</span>
            </Link>
            <Link to="knowledge" section="five-senses" className="ul">
              Supporting evidence <span className="arr">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
