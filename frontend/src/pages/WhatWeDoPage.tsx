import { View } from '../components/layout/View';
import { Link } from '../components/navigation/Link';
import { CtaPanel } from '../components/shared/CtaPanel';
import { PageHero } from '../components/shared/PageHero';
import { SectionBar } from '../components/shared/SectionBar';
import { sectionId } from '../routing/views';
import { ApplicationsSection } from '../sections/what-we-do/ApplicationsSection';
import { EngagementSection } from '../sections/what-we-do/EngagementSection';
import { SectorsSection } from '../sections/what-we-do/SectorsSection';
import { ServicesSection } from '../sections/what-we-do/ServicesSection';

const SECTIONS = [
  { id: sectionId('what-we-do', 'services'), label: 'Services' },
  { id: sectionId('what-we-do', 'sectors'), label: 'Sectors We Serve' },
  { id: sectionId('what-we-do', 'engagement'), label: 'Engagement Models' },
];

/** Services, the sectors they serve and how an engagement works. */
export function WhatWeDoPage() {
  return (
    <View name="what-we-do">
      <PageHero
        label="What we do"
        title="Build health and performance into the way your organisation works."
        lede="From identifying adaptation gaps to designing and evaluating practical responses, our work is shaped around your organisation’s priorities."
      >
        <div className="flex flex-wrap items-center gap-3 mt-8">
          <Link to="contact" className="btn btn-dark">
            Start a Conversation <span className="arr">→</span>
          </Link>
        </div>
      </PageHero>
      <div>
        <SectionBar items={SECTIONS} label="What we do" className="-mt-[calc(var(--spacing-sec)/2)] mb-[calc(var(--spacing-sec)/2)]" />
        <ServicesSection />
        <SectorsSection />
        <EngagementSection />
      </div>
      <ApplicationsSection />
      <div className="sec">
        <div className="wrap">
          <CtaPanel>
            <h2 className="d2">Discuss your organisation’s priorities.</h2>
            <p>Tell us what you want to improve. We will explore whether Sagework can help.</p>
            <div className="flex flex-wrap items-center gap-3 mt-8">
              <Link to="contact" className="btn btn-ink">
                Start a Conversation <span className="arr">→</span>
              </Link>
              <Link to="knowledge" className="btn btn-ink-line">
                Knowledge
              </Link>
            </div>
          </CtaPanel>
        </div>
      </div>
    </View>
  );
}
