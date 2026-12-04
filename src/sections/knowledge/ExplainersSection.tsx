import { GutJourney } from '../../components/home/GutJourney';
import { sectionId } from '../../routing/views';

/** Visual explainer: the journey through the gut, from first bite to the brain. */
export function ExplainersSection() {
  return (
    <section id={sectionId('knowledge', 'explainers')} className="anchor">
      <GutJourney />
    </section>
  );
}
