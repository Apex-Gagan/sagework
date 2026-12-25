import type { PointerEvent } from 'react';
import advisory from '../../assets/engagement/advisory.webp';
import partnership from '../../assets/engagement/partnership.webp';
import project from '../../assets/engagement/project.webp';
import workshops from '../../assets/engagement/workshops.webp';
import { Link } from '../../components/navigation/Link';
import { ENGAGEMENT_MODELS, type EngagementModel } from '../../data/sectors';
import { prefersReducedMotion } from '../../lib/motion';
import { sectionId } from '../../routing/views';

/** The logo's leaf, arranged as each model works. */
const LEAVES: Record<EngagementModel['shape'], string> = {
  /** one leaf, complete */
  project,
  /** the same leaf, again and again */
  advisory,
  /** a circle of leaves */
  workshops,
  /** two different leaves, crossed */
  partnership,
};

/** Turns a card towards the mouse. The angles are read by `.model` in site.css. */
function lean(event: PointerEvent<HTMLLIElement>) {
  if (event.pointerType !== 'mouse' || prefersReducedMotion) return;
  const card = event.currentTarget;
  const box = card.getBoundingClientRect();
  const across = (event.clientX - box.left) / box.width - 0.5;
  const down = (event.clientY - box.top) / box.height - 0.5;
  card.style.setProperty('--turn', `${across * 14}deg`);
  card.style.setProperty('--tip', `${down * -10}deg`);
}

function settle({ currentTarget: card }: PointerEvent<HTMLLIElement>) {
  card.style.removeProperty('--turn');
  card.style.removeProperty('--tip');
}

/** Engagement Models: the formats a piece of work can take, and how each one begins. */
export function EngagementSection() {
  return (
    <section id={sectionId('what-we-do', 'engagement')} className="anchor anchor-bar sec paper">
      <div className="wrap">
        <h2 className="label">Engagement models</h2>
        <ul className="models">
          {ENGAGEMENT_MODELS.map(({ name, shape }) => (
            <li key={name} onPointerMove={lean} onPointerLeave={settle}>
              <div className="model">
                <div className="model-face">
                  <img src={LEAVES[shape]} alt="" loading="lazy" decoding="async" />
                </div>
                <img src={LEAVES[shape]} alt="" loading="lazy" decoding="async" />
                <h3 className="d3">{name}</h3>
              </div>
            </li>
          ))}
        </ul>
        <div className="models-copy">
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
