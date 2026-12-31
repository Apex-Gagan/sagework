import { View } from '../components/layout/View';
import { Link } from '../components/navigation/Link';
import { CtaPanel } from '../components/shared/CtaPanel';
import { PageHero } from '../components/shared/PageHero';
import { SectionBar } from '../components/shared/SectionBar';
import { SHOW_BOOKS } from '../config/launch';
import { RESEARCH_SECTIONS } from '../data/navigation';
import { sectionId } from '../routing/views';
import { ArticlesSection } from '../sections/knowledge/ArticlesSection';
import { BooksSection } from '../sections/knowledge/BooksSection';
import { EvidenceLibrary } from '../sections/knowledge/EvidenceLibrary';
import { ExplainersSection } from '../sections/knowledge/ExplainersSection';
import { PublicationsSection } from '../sections/knowledge/PublicationsSection';
import { ResearchSection } from '../sections/knowledge/ResearchSection';
import { WhitePapersSection } from '../sections/knowledge/WhitePapersSection';

const RESEARCH_TABS = RESEARCH_SECTIONS.map(({ label, to, section }) => ({
  id: sectionId(to, section),
  label,
  route: { view: to, section },
}));

/** Research, white papers and the evidence behind the work, with the explainers below them. */
export function KnowledgePage() {
  return (
    <View name="knowledge">
      <PageHero
        label="Knowledge"
        title="Research that informs human systems design"
        lede="Sagework connects scientific research and evidence synthesis with the practical questions facing leaders, institutions and communities."
      />
      <ResearchSection />
      {/* The tabs stay in view for as long as the sections they open are being read. */}
      <div>
        <SectionBar items={RESEARCH_TABS} label="Research" className="mt-[calc(var(--spacing-sec)/2)] -mb-[calc(var(--spacing-sec)/2)]" />
        <PublicationsSection />
        <WhitePapersSection />
        <EvidenceLibrary />
      </div>
      <ExplainersSection />
      <ArticlesSection />
      {SHOW_BOOKS && <BooksSection />}
      <div className="sec">
        <div className="wrap">
          <CtaPanel>
            <p className="label">From research to application</p>
            <h2 className="d2">
              Research informs our recommendations; contextual assessment and evaluation guide their
              application.
            </h2>
            <div className="flex flex-wrap items-center gap-3 mt-8">
              <Link to="what-we-do" className="btn btn-ink">
                Work with Sagework <span className="arr">→</span>
              </Link>
              <Link to="about" section="five-senses" className="btn btn-ink-line">
                Explore the Five Senses
              </Link>
            </div>
          </CtaPanel>
        </div>
      </div>
    </View>
  );
}
