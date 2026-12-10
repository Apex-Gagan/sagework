import type { CSSProperties } from 'react';

/**
 * The heading, set as a block: every line is sized to the same width, so the short lines ("Systems",
 * "productivity,") come out largest. `em` is the line's width at font-size 1, in Inter Tight 500.
 */
const LINES = [
  { text: 'Systems', em: 3.54 },
  { text: 'are designed for', em: 6.47 },
  { text: 'productivity,', em: 4.95 },
  { text: 'not for human potential', em: 9.28 },
];

/** Heads the challenge on the home page and the Human Adaptation Gap section it links to. */
export function ChallengeHeading() {
  return (
    <h2 className="d2 blockhead">
      {LINES.map(({ text, em }) => (
        <span key={text} style={{ '--em': em } as CSSProperties}>
          {text}{' '}
        </span>
      ))}
    </h2>
  );
}
