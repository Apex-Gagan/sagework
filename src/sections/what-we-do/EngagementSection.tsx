import { Link } from '../../components/navigation/Link';
import { ENGAGEMENT_MODELS } from '../../data/sectors';
import { useInView } from '../../lib/useInView';
import { sectionId } from '../../routing/views';
import { EngagementShape } from './EngagementShape';

/**
 * Engagement Models: the formats a piece of work can take, each drawn as its shape over time from
 * one shared starting point, and how each one begins.
 */
export function EngagementSection() {
  const [ref, seen] = useInView<HTMLUListElement>();

  return (
    <section id={sectionId('what-we-do', 'engagement')} className="anchor anchor-bar sec paper">
      <div className="wrap">
        <h2 className="label">Engagement models</h2>
        <ul className={seen ? 'courses seen' : 'courses'} ref={ref}>
          {ENGAGEMENT_MODELS.map(({ name, shape }) => (
            <li key={name}>
              <span>{name}</span>
              <EngagementShape shape={shape} />
            </li>
          ))}
        </ul>
        <div className="courses-copy">
          <p className="lede">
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
