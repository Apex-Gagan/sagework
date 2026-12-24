import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Cutout } from '../../components/shared/Cutout';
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

/** Her titles, one under another, in the order the client gave. */
const TITLES = [
  'Business Leader',
  'Human Systems Design Expert',
  'Clinical Nutrition Scientist',
  'Gut Microbiome Researcher',
];

/** One span per letter, so each can come into focus in turn. */
function Letters({ text, from }: { text: string; from: number }) {
  return [...text].map((letter, i) => (
    <span className="ch" key={i} style={{ '--i': from + i } as CSSProperties}>
      {letter}
    </span>
  ));
}

/**
 * Opens the About page like a magazine cover: her name runs across the top as the masthead, in
 * raised letters, under the header's logo enlarged to span "Dr" (see useEnlargedLogo, which finds
 * the name by its class, fbanner-name), and her seated portrait, shown
 * whole, stands in front of it right of centre, with her head between "Shruti" and "Pai". Her role
 * and her titles, one under another, are at the left, under the name. The photo's studio backdrop
 * is removed in the browser first. On phones and portrait tablets the name comes first, then the
 * portrait, then the role and titles. The name comes into focus letter by letter, then light passes
 * across it. The portrait fades in once its cut-out is ready.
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
      className={play ? 'fbanner anchor play' : 'fbanner anchor'}
      id={sectionId('about', 'hero')}
      ref={ref}
    >
      <h2 className="fbanner-name" aria-label="Dr Shruti Pai">
        <span className="ln" aria-hidden="true">
          <Letters text={FIRST} from={0} />
          <span className="gap"></span>
          <Letters text={LAST} from={FIRST.length + 1} />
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
        <p className="label">Founder and Director</p>
        <ul className="fbanner-titles">
          {TITLES.map((title) => (
            <li key={title}>{title}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
