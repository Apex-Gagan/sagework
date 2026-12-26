import { View } from '../components/layout/View';
import { Link } from '../components/navigation/Link';
import { CtaPanel } from '../components/shared/CtaPanel';
import { PageHero } from '../components/shared/PageHero';
import { SageOsSection } from '../sections/approach/SageOsSection';
import { SageTriadSection } from '../sections/approach/SageTriadSection';

/** The methodology: the triad and the operating system. */
export function ApproachPage() {
  return (
    <View name="approach">
      <PageHero
        label="Our approach"
        title="Identify the gap. Design the response."
        lede="Sagework connects human needs with organisational conditions through the SAGE Triad and SAGE OS."
      >
        <div className="flex flex-wrap items-center gap-3 mt-8">
          <Link to="approach" section="sage-triad" className="btn btn-dark">
            The SAGE Triad <span className="arr">↓</span>
          </Link>
          <Link to="approach" section="sage-os" className="ul">
            SAGE OS <span className="arr">↓</span>
          </Link>
        </div>
      </PageHero>
      <SageTriadSection />
      <SageOsSection />
      <div className="sec-s">
        <div className="wrap">
          <CtaPanel>
            <p className="label">Work with Sagework</p>
            <h2 className="d2">
              What are the conditions in your organisation asking of the people within it?
            </h2>
            <p>
              Explore how sensory conditions can be assessed within your workplace, healthcare
              setting, educational institution or hospitality environment.
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-8">
              <Link to="contact" className="btn btn-ink">
                Start a Conversation <span className="arr">→</span>
              </Link>
              <Link to="what-we-do" className="btn btn-ink-line">
                What we do
              </Link>
            </div>
          </CtaPanel>
        </div>
      </div>
    </View>
  );
}
