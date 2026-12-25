import advisoryFilm from '../../assets/plants/advisory.mp4';
import advisory from '../../assets/plants/advisory.webp';
import partnershipFilm from '../../assets/plants/partnership.mp4';
import partnership from '../../assets/plants/partnership.webp';
import projectFilm from '../../assets/plants/project.mp4';
import project from '../../assets/plants/project.webp';
import workshopsFilm from '../../assets/plants/workshops.mp4';
import workshops from '../../assets/plants/workshops.webp';
import { Link } from '../../components/navigation/Link';
import { GrowthFilm, type Shot } from '../../components/shared/GrowthFilm';
import { ENGAGEMENT_MODELS, type EngagementModel } from '../../data/sectors';
import { sectionId } from '../../routing/views';

/** Each model as what grows from the same seed. */
const PLANTS: Record<EngagementModel['shape'], Shot> = {
  /** a beginning and an end: one stem, one finished leaf */
  project: { still: project, film: projectFilm },
  /** no end, and a steady beat of leaves */
  advisory: { still: advisory, film: advisoryFilm },
  /** a circle, on a few occasions */
  workshops: { still: workshops, film: workshopsFilm },
  /** two different stems on one course */
  partnership: { still: partnership, film: partnershipFilm },
};

/** Engagement Models: the formats a piece of work can take, and how each one begins. */
export function EngagementSection() {
  return (
    <section id={sectionId('what-we-do', 'engagement')} className="anchor anchor-bar sec paper">
      <div className="wrap">
        <h2 className="label">Engagement models</h2>
        <ul className="courses">
          {ENGAGEMENT_MODELS.map(({ name, shape }) => (
            <li key={name}>
              <span>{name}</span>
              <GrowthFilm className="course-film" wide={PLANTS[shape]} alt="" enough={0.15} />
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
