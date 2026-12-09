import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Cutout } from '../../components/shared/Cutout';
import { LeafMark } from '../../components/shared/LeafMark';
import { MEDIA } from '../../data/media';
import { sectionId } from '../../routing/views';

const PHOTO = MEDIA['founder-banner'];
/** shruti_founder.webp (1086 x 1448) from the top of her hair down to the knees, as fractions. */
const CROP = { x: 267 / 1086, y: 133 / 1448, w: 761 / 1086, h: 877 / 1448 };
/** No-break space: each letter is its own inline-block, where a plain space would collapse. */
const FIRST_LINE = 'Dr Shruti';
const SECOND_LINE = 'Pai';
/** Joins the two lines where they share one, on laptops and desktops; hidden on phones. */
const NBSP = '\u00a0';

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

/** One span per letter, so each can come into focus in turn. */
function Letters({ text, from }: { text: string; from: number }) {
  return [...text].map((letter, i) => (
    <span className="ch" key={i} style={{ '--i': from + i } as CSSProperties}>
      {letter}
    </span>
  ));
}

/**
 * Opens the About page: her name set large across the top (on one line on laptops and desktops,
 * two on phones), her seated portrait at the right and the introduction to her left; the photo's
 * studio backdrop is removed in the browser first. The name comes into focus letter by letter, the
 * leaf draws itself, then light passes across the name. The portrait fades in once its cut-out is
 * ready.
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
          <Letters text={FIRST_LINE} from={0} />
          <span className="ch sp" style={{ '--i': FIRST_LINE.length } as CSSProperties}>
            {NBSP}
          </span>
        </span>
        <span className="ln" aria-hidden="true">
          <Letters text={SECOND_LINE} from={FIRST_LINE.length + 1} />
          <LeafMark className="fbanner-leaf" />
        </span>
        <span className="sheen" aria-hidden="true">
          <span className="ln">
            {FIRST_LINE}
            <span className="sp">{NBSP}</span>
          </span>
          <span className="ln">{SECOND_LINE}</span>
        </span>
      </h2>
      <div className="fbanner-motes" aria-hidden="true">
        {MOTES.map((style, m) => (
          <i key={m} style={style}></i>
        ))}
      </div>
      <figure className={shown ? 'fbanner-photo shown' : 'fbanner-photo'}>
        {PHOTO.src && <Cutout src={PHOTO.src} crop={CROP} alt={PHOTO.alt ?? ''} onShow={show} />}
      </figure>
      <div className="fbanner-copy">
        <p className="label">Founder and Director, Sagework</p>
        <p className="lede">
          Business leader, clinical nutrition scientist, gut microbiome researcher and human systems
          designer.
        </p>
      </div>
    </section>
  );
}
