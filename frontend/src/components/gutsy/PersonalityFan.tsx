import type { CSSProperties } from 'react';
import { CONTENT } from '../../data/content';
import { imageUrl } from '../../lib/imageUrl';

/**
 * Where a card sits, by how far it is from the middle card: further out, it is smaller, turned a
 * little more and moved aside by less each time, so that every face stays in view and the outer
 * cards stay inside the fan's own width. Sized for five.
 */
const place = (fromMiddle: number) => {
  const away = Math.abs(fromMiddle);
  return {
    '--x': `${Math.sign(fromMiddle) * (24 * away - 3 * away * away)}cqw`,
    '--r': `${fromMiddle * 5}deg`,
    '--s': 1 - 0.13 * away,
    '--z': 5 - Math.round(away),
  };
};

/**
 * DrGutsy's five personalities as a hand of cards, in their own order: the middle one is in front,
 * with her name showing. They fan out when the page opens; a card lifts on hover or focus, and
 * picking one opens her below.
 */
export function PersonalityFan({ onPick }: { onPick: (index: number) => void }) {
  // In the fan's own order (heroPosition), each keeping her place among the cards for onPick.
  const people = CONTENT.gutsyPersonalities
    .map((person, card) => ({ ...person, card }))
    .sort((a, b) => a.heroPosition - b.heroPosition || a.card - b.card);
  const middle = (people.length - 1) / 2;

  return (
    <div className="gfan">
      {people.map(({ name, image, card }, index) => {
        const fromMiddle = index - middle;
        return (
          <button
            key={name}
            type="button"
            className={fromMiddle === 0 ? 'gfan-card mid' : 'gfan-card'}
            style={{ ...place(fromMiddle), '--i': index } as CSSProperties}
            aria-label={`Meet ${name}`}
            onClick={() => onPick(card)}
          >
            <img src={imageUrl(image)} alt="" decoding="async" />
            <span className="gfan-name" aria-hidden="true">
              {name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
