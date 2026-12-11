import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Cutout } from '../../components/shared/Cutout';
import { LeafMark } from '../../components/shared/LeafMark';
import { MEDIA } from '../../data/media';
import { sectionId } from '../../routing/views';

const PHOTO = MEDIA['founder-banner'];
/** shruti_founder.webp (1086 x 1448) from the top of her hair down to her shoes, as fractions. */
const CROP = { x: 238 / 1086, y: 133 / 1448, w: 792 / 1086, h: 1243 / 1448 };
/** Where the studio floor starts in it. */
const FLOOR = 1040 / 1448;
/**
 * Her name, on one line. Between the two parts is a gap sized in CSS, where her head comes forward.
 * Each letter is its own inline-block, so the space is a no-break one.
 */
const FIRST = 'Dr\u00a0Shruti';
const LAST = 'Pai';

/** Specks of light drifting up the banner: position, size, timing and sideways drift. */
const MOTES = Array.from(
  { length: 12 },
  (_, m) =>
    ({
      left: `${(4 + m * 4.6).toFixed(1)}%`,
      '--s': `${6 + ((m * 7) % 14)}px`,
      '--d': `${11 + ((m * 3) % 9)}s`,
      '--dl': `${(1.5 + m * 0.9).toFixed(1)}s`,
      '--x': `${(m % 2 ? 1 : -1) * (12 + m * 3)}px`,
    }) as CSSProperties,
);

const LEDE =
  'Business leader, clinical nutrition scientist, gut microbiome researcher and human systems designer.';

/** The introduction, with the first letter of every word set apart in its own face. */
function Initials({ text }: { text: string }) {
  return text.split(' ').map((word, w) => (
    <span className="word" key={w}>
      {w > 0 && ' '}
      <span className="ini">{word[0]}</span>
      {word.slice(1)}
    </span>
  ));
}

/** One span per letter, so each can come into focus in turn. */
function Letters({ text, from }: { text: string; from: number }) {
  return [...text].map((letter, i) => (
    <span className="ch" key={i} style={{ '--i': from + i } as CSSProperties}>
      {letter}
    </span>
  ));
}

/**
 * Opens the About page like a magazine cover: her name and the leaf run across the top as the
 * masthead, in raised letters, and her seated portrait, shown whole, stands in front of it right of
 * centre, with her head between "Shruti" and "Pai". The introduction is at the left, under the name.
 * The photo's studio backdrop is removed in the browser first. On phones and portrait tablets the
 * name comes first, then the portrait, then the introduction. The name comes into focus letter by
 * letter, the leaf draws itself, then light passes across the name. The portrait fades in once its
 * cut-out is ready.
 */
export function FounderBanner() {
  const ref = useRef<HTMLElement>(null);
  const [play, setPlay] = useState(false);
  const [shown, setShown] = useState(false);
  const show = useCallback(() => setShown(true), []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setPlay(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      className={play ? 'fbanner play' : 'fbanner'}
      id={sectionId('about', 'hero')}
      ref={ref}
    >
      <h2 className="fbanner-name" aria-label="Dr Shruti Pai">
        <span className="ln" aria-hidden="true">
          <Letters text={FIRST} from={0} />
          <span className="gap"></span>
          <Letters text={LAST} from={FIRST.length + 1} />
          <LeafMark className="fbanner-leaf" />
        </span>
        <span className="sheen" aria-hidden="true">
          <span className="ln">
            {FIRST}
            <span className="gap"></span>
            {LAST}
          </span>
        </span>
      </h2>
      <div className="fbanner-motes" aria-hidden="true">
        {MOTES.map((style, m) => (
          <i key={m} style={style}></i>
        ))}
      </div>
      <figure className={shown ? 'fbanner-photo shown' : 'fbanner-photo'}>
        {PHOTO.src && (
          <Cutout src={PHOTO.src} crop={CROP} floor={FLOOR} alt={PHOTO.alt ?? ''} onShow={show} />
        )}
      </figure>
      <div className="fbanner-copy">
        <p className="label">Founder and Director, Sagework</p>
        <p className="lede">
          <Initials text={LEDE} />
        </p>
      </div>
    </section>
  );
}
