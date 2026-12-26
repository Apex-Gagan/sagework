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
          <div className="col-[1/span_5]">
            <p className="label">Our expertise</p>
            <h2 className="d2">Multidisciplinary expertise. Practical application.</h2>
            <Link to="knowledge" className="ul">
              The research behind the practice <span className="arr">→</span>
            </Link>
          </div>
          <div className="col-[7/span_6]">
            <ul className="border-t border-line">
              {DOMAINS.map((domain) => (
                <li
                  key={domain}
                  className="border-b border-line py-5 font-display text-[clamp(1.15rem,1.6vw,1.4rem)] leading-[1.25] font-medium tracking-[-.02em]"
                >
                  {domain}
                </li>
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
