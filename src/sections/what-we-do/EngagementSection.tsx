import type { PointerEvent } from 'react';
import { Link } from '../../components/navigation/Link';
import { ENGAGEMENT_ICONS, ICON_LINE } from '../../data/engagementIcons';
import { ENGAGEMENT_MODELS } from '../../data/sectors';
import { prefersReducedMotion } from '../../lib/motion';
import { sectionId } from '../../routing/views';

function Icon({ className, d }: { className: string; d: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 256 256"
      fill="none"
      strokeWidth={ICON_LINE}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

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
                  <Icon className="model-shade" d={ENGAGEMENT_ICONS[shape]} />
                </div>
                <Icon className="model-icon" d={ENGAGEMENT_ICONS[shape]} />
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
