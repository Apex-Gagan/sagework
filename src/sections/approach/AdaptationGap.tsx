import { Media } from '../../components/shared/Media';
import { sectionId } from '../../routing/views';

/** The Human Adaptation Gap: why the approach exists. */
export function AdaptationGap() {
  return (
    <section id={sectionId('approach', 'adaptation-gap')} className="anchor sec paper">
      <div className="wrap two">
        <div className="c-l">
          <p className="label">The Human Adaptation Gap</p>
          <h2 className="d2">Modern systems are changing faster than human biology.</h2>
          <Media id="approach-gap" className="gapimg" />
        </div>
        <div className="c-r">
          <p className="lede" style={{ color: 'var(--ink)' }}>
            Artificial light extends the day. Digital systems compete for attention. Food
            environments prioritise convenience. Buildings can disconnect people from movement,
            nature and restorative rhythms.
          </p>
          <p>
            Work and education often demand continuous performance without creating the conditions
            that sustain it. This mismatch is associated with disrupted sleep, fatigue, persistent
            stress, reduced concentration, poorer metabolic health and slower recovery.
          </p>
          <p>
            <strong style={{ fontWeight: '600' }}>
              Sagework examines this as the Human Adaptation Gap:
            </strong>
            {
              ' the distance between what modern systems demand from people and what human biology needs to function well.'
            }
          </p>
          <p className="grey">
            Many health solutions focus on the individual after the effects appear. Sagework begins
            with the system itself. People do not live in silos. Nutrition cannot be separated from
            the environment in which people eat. Behaviour cannot be separated from the biological,
            social and structural conditions that make it possible. Space is not simply a backdrop.
            It is an active input into how people feel, behave and recover.
          </p>
        </div>
      </div>
    </section>
  );
}
