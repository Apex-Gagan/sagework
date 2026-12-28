import { useState, type CSSProperties } from 'react';
import type { GutsyPersonality } from '../../data/content';
import { imageUrl } from '../../lib/imageUrl';

/** How wide her glasses are on the card, as a share of its width. */
const GLASSES = 0.34;
/** How far down the card the middle of her glasses sits, as a share of its height. */
const EYES = 0.23;
/** The card: 9:16, its height in card widths. */
const TALL = 16 / 9;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/**
 * Where the portrait goes in a 9:16 card so that her face lands where the other four do: zoomed in
 * until her glasses are GLASSES wide, then moved so they sit at EYES, across the middle. It always
 * covers the card, so a face near an edge comes as close as it can. `ratio` is the portrait's height
 * over its width.
 */
function placement({ faceX, faceY, faceWidth }: GutsyPersonality, ratio: number): CSSProperties {
  // the smallest width, in card widths, that still covers the card
  const cover = Math.max(1, TALL / ratio);
  if (!faceWidth) {
    const height = cover * ratio;
    return { width: `${cover * 100}%`, left: `${((1 - cover) / 2) * 100}%`, top: `${(((TALL - height) * 0.25) / TALL) * 100}%` };
  }
  const width = Math.max(cover, GLASSES / (faceWidth / 100));
  const height = width * ratio;
  const left = clamp(0.5 - (faceX / 100) * width, 1 - width, 0);
  const top = clamp(EYES * TALL - (faceY / 100) * height, TALL - height, 0);
  return { width: `${width * 100}%`, left: `${left * 100}%`, top: `${(top / TALL) * 100}%` };
}

/** Her portrait in a 9:16 frame, with her face where the others' are. */
export function FacePortrait({ person }: { person: GutsyPersonality }) {
  const [ratio, setRatio] = useState(16 / 9);
  return (
    <span className="gp-frame">
      <img
        src={imageUrl(person.image)}
        alt={`DrGutsy as ${person.name}`}
        loading="lazy"
        decoding="async"
        style={placement(person, ratio)}
        onLoad={(event) => {
          const { naturalWidth, naturalHeight } = event.currentTarget;
          if (naturalWidth) setRatio(naturalHeight / naturalWidth);
        }}
      />
    </span>
  );
}
