import { Link } from '../../components/navigation/Link';
import { PageHero } from '../../components/shared/PageHero';
import { sectionId } from '../../routing/views';

/** Identity and purpose: what Sagework is and why it exists. */
export function AboutSagework() {
  return (
    <section id={sectionId('about', 'sagework')} className="anchor">
      <PageHero
        wide
        label="About Sagework"
        title={
          <>
            Sagework is an <span style={{ whiteSpace: 'nowrap' }}>evidence-led</span> advisory and
            human systems design practice.
          </>
        }
        lede="We work with leaders, institutions and organisations on decisions about the environments and operating practices that influence health, resilience and performance."
      >
        <p className="lede">
          Our approach integrates biology, environment and behaviour in designing systems. We
          examine how factors such as nutrition, the gut microbiome, the built environment and
          everyday behaviours interact within a specific setting. This helps us identify which
          factors warrant attention and where the organisation can make meaningful changes.
        </p>
        <p className="lede">
          We work from assessment through implementation. We define the challenge, evaluate the
          evidence and develop strategies that inform how spaces, programme and operating practices
          are designed and delivered.
        </p>
        <div className="row mt">
          <Link to="contact" className="btn btn-dark">
            Start a Conversation <span className="arr">→</span>
          </Link>
          <Link to="approach" className="ul">
            Our approach <span className="arr">→</span>
          </Link>
        </div>
      </PageHero>
      <div className="sec paper">
        <div className="wrap two who">
          <p className="label">Who we are</p>
          <div className="c-l">
            <h2 className="d2">Health is shaped by systems.</h2>
          </div>
          <div className="c-r">
            <p className="lede" style={{ color: 'var(--ink)' }}>
              Sagework is an evidence-led advisory and design practice working across biology,
              environment and behaviour.
            </p>
            <p className="grey">
              We bring these forces into one evidence-led framework and translate research into
              practical strategy, system design and implementation for organisations, institutions
              and leaders addressing complex human challenges. Sagework advises leaders who
              recognise that health, resilience and performance are shaped by systems, not
              information alone.
            </p>
            <p className="pull">
              Sagework reconnects these parts through science, systems thinking and design.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
