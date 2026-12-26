import { Media } from '../../components/shared/Media';
import { sectionId } from '../../routing/views';

/** The Human Adaptation Gap, within Our Expertise. */
export function AdaptationGap() {
  return (
    <section id={sectionId('about', 'adaptation-gap')} className="anchor sec bg-paper">
      <div className="wrap two">
        <div className="col-[1/span_5]">
          <h2 className="d2">The Human Adaptation Gap</h2>
          <Media id="adaptation-gap" className="mt-6 block w-full rounded-card" />
        </div>
        <div className="col-[7/span_6]">
          <p className="lede text-ink">
            The Human Adaptation Gap is the mismatch between the demands of modern systems and what
            people need to function, recover and perform.
          </p>
          <p>
            When workplace routines, physical environments or institutional practices make healthy
            behaviours difficult, these gaps may affect both human wellbeing and organisational
            performance.
          </p>
          <p>
            Rather than addressing challenges at the individual level alone, Sagework works at the
            system level to create conditions that support health, resilience and sustained
            performance.
          </p>
        </div>
      </div>
    </section>
  );
}
