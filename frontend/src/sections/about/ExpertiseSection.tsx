import { Link } from '../../components/navigation/Link';
import { sectionId } from '../../routing/views';
import { AdaptationGap } from './AdaptationGap';
import { FiveSensesSection } from './FiveSensesSection';

/** The domains the practice works across. */
const DOMAINS = [
  'Clinical nutrition, gut microbiome science and preventive health',
  'Evidence synthesis, maternal health and early-life biology',
  'Healthcare, education, food systems and hospitality',
  'Human systems design, environmental experience and organisational practices',
];

/**
 * Our Expertise: the domains of the practice, then the two ideas behind it, the Human Adaptation
 * Gap and the Five Senses.
 */
export function ExpertiseSection() {
  return (
    <section id={sectionId('about', 'expertise')} className="anchor">
      <div className="sec">
        <div className="wrap two">
          <div className="c-l">
            <p className="label">Our expertise</p>
            <h2 className="d2">Multidisciplinary expertise. Practical application.</h2>
            <Link to="knowledge" className="ul">
              The research behind the practice <span className="arr">→</span>
            </Link>
          </div>
          <div className="c-r">
            <ul className="ruled">
              {DOMAINS.map((domain) => (
                <li key={domain}>{domain}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <AdaptationGap />
      <FiveSensesSection />
    </section>
  );
}
