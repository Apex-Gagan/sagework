import type { CSSProperties } from 'react';
import { LEAF_PATH } from '../../data/leaf';
import { LEAF_PLACE, WORDMARK } from '../../data/wordmark';
import { cx } from '../../lib/classes';
import { useInView } from '../../lib/useInView';

interface LogoStoryProps {
  /** What stands under the logo, side by side. */
  statements: { title: string; text: string }[];
}

/** When each letter appears, in seconds: as the leaf passes it (lstory-write in logo-story.css). */
const LETTERS_FROM = 1.75;
const LETTER_STEP = 0.155;
/** When the statements begin, and how soon each word follows the one before it. */
const WORDS_FROM = 3.1;
const WORD_STEP = 0.05;

const at = (seconds: number) => ({ '--when': `${seconds.toFixed(3)}s` }) as CSSProperties;

/**
 * The Sagework logo, written by its own leaf when it is first seen: the leaf draws itself, crosses
 * the page leaving the letters behind it, and settles in its place. The statements under it then
 * light up word by word.
 */
export function LogoStory({ statements }: LogoStoryProps) {
  const [ref, seen] = useInView<HTMLDivElement>(0.3);
  return (
    <div ref={ref} className={cx('lstory', seen && 'seen')}>
      <svg viewBox="-4 -46 430 152" role="img" aria-label="Sagework">
        {WORDMARK.map(({ letter, path }, i) => (
          <path key={letter + i} className="letter" d={path} style={at(LETTERS_FROM + i * LETTER_STEP)} />
        ))}
        <g className="leaf">
          <path pathLength={1000} d={LEAF_PATH} transform={LEAF_PLACE} />
        </g>
      </svg>
      <div className="lstory-words">
        {statements.map(({ title, text }) => (
          <div key={title}>
            <h2 className="h4" style={at(WORDS_FROM)}>
              {title}
            </h2>
            <p>
              {text.split(' ').map((word, i) => (
                <i key={i} style={at(WORDS_FROM + 0.25 + i * WORD_STEP)}>
                  {i > 0 && ' '}
                  {word}
                </i>
              ))}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
