import type { PointerEvent } from 'react';
import { Link } from '../../components/navigation/Link';
import { CONTENT } from '../../data/content';
import { ENGAGEMENT_ICONS, ICON_LINE } from '../../data/engagementIcons';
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

/** Turns a card towards the mouse. The angles are read by `.model` in engagement-models.css. */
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
    <section id={sectionId('what-we-do', 'engagement')} className="anchor sec overflow-x-clip bg-paper">
      <div className="wrap">
        <h2 className="label">Engagement models</h2>
        <ul className="mt-[clamp(36px,3.6vw,56px)] grid grid-cols-4 gap-[clamp(20px,2.3vw,34px)] max-lg:grid-cols-2 max-lg:gap-7.5 max-[601px]:gap-5.5">
          {CONTENT.engagementModels.map(({ name, icon }) => (
            <li
              key={name}
              className="perspective-[1000px]"
              onPointerMove={lean}
              onPointerLeave={settle}
            >
              <div className="model">
                <div className="model-face">
                  <Icon className="model-shade" d={ENGAGEMENT_ICONS[icon]} />
                </div>
                <Icon className="model-icon" d={ENGAGEMENT_ICONS[icon]} />
                <h3 className="d3">{name}</h3>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-[clamp(48px,4.6vw,72px)] ml-[calc(50%+clamp(10px,1.15vw,17px))] max-lg:ml-0">
          <p className="lede text-ink">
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
