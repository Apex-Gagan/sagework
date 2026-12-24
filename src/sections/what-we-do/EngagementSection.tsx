import { Link } from '../../components/navigation/Link';
import { ENGAGEMENT_MODELS } from '../../data/sectors';
import { sectionId } from '../../routing/views';

/** Engagement Models: the formats a piece of work can take, and how each one begins. */
export function EngagementSection() {
  return (
    <section id={sectionId('what-we-do', 'engagement')} className="anchor anchor-bar sec paper">
      <div className="wrap two">
        <div className="c-l">
          <h2 className="label">Engagement models</h2>
          <ul className="ruled ruled-lg">
            {ENGAGEMENT_MODELS.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
        <div className="c-r engage-copy">
          <p className="lede" style={{ color: 'var(--ink)' }}>
            Each engagement begins with a defined challenge and agreed scope, deliverables,
            resources and measures of progress. We collaborate with the client team and relevant
            specialist partners, with operational decisions remaining with the client.
          </p>
          <Link to="approach" section="sage-os" className="ul">
            How SAGE OS works <span className="arr">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
