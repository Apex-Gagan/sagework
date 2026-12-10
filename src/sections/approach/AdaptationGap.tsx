import { ChallengeHeading } from '../../components/shared/ChallengeHeading';
import { Media } from '../../components/shared/Media';
import { sectionId } from '../../routing/views';

/** The Human Adaptation Gap: why the approach exists. */
export function AdaptationGap() {
  return (
    <section id={sectionId('approach', 'adaptation-gap')} className="anchor sec paper">
      <div className="wrap two">
        <div className="c-l">
          <p className="label">The Human Adaptation Gap</p>
          <ChallengeHeading />
          <Media id="approach-gap" className="gapimg" />
        </div>
        <div className="c-r">
          <p className="lede" style={{ color: 'var(--ink)' }}>
            Work and education often demand sustained performance without creating the conditions to
            support it. This mismatch is associated with disrupted sleep, fatigue, persistent
            stress, reduced concentration, poorer metabolic health and slower recovery.
          </p>
          <p>
            Sagework begins with the system itself. We define the Human Adaptation Gap as the
            mismatch between the demands of modern systems and the biological needs of people.
          </p>
          <p>
            Rather than addressing these challenges at the individual level alone, Sagework works at
            the system level to create conditions that support health, resilience and sustained
            performance.
          </p>
        </div>
      </div>
    </section>
  );
}
