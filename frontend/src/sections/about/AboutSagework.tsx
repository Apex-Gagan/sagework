import { Link } from '../../components/navigation/Link';
import { PageHero } from '../../components/shared/PageHero';
import { sectionId } from '../../routing/views';

/** Identity and purpose: what Sagework is, whom it advises and how it works. */
export function AboutSagework() {
  return (
    <section id={sectionId('about', 'sagework')} className="anchor sec">
      <PageHero
        wide
        label="About Sagework"
        title={
          <>
            Sagework is an <span className="whitespace-nowrap">evidence-led</span> advisory and
            human systems design practice.
          </>
        }
        lede="We advise leaders, institutions and organisations on the environments and operating practices that shape health, resilience and performance."
      >
        <p className="lede">
          By integrating biology, environment and behaviour, we identify Human Adaptation Gaps and
          design feasible responses, from assessment through implementation and evaluation.
        </p>
        <div className="flex flex-wrap items-center gap-3 mt-8">
          <Link to="contact" className="btn btn-dark">
            Start a Conversation <span className="arr">→</span>
          </Link>
          <Link to="approach" className="ul">
            Our approach <span className="arr">→</span>
          </Link>
        </div>
      </PageHero>
    </section>
  );
}
