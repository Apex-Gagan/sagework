import { useCallback, useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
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
  'Clinical Nutrition Scientist',
  'Gut Microbiome Researcher',
  'Human Systems Design Expert',
];

/**
 * The header logo (src/assets/brand-logo.png, 1041 x 230): its ink starts 6px in and is 1029px
 * wide, and 217px tall, from the leaf's tip to the foot of the g.
 */
const LOGO_INK = { left: 6 / 1041, width: 1029 / 1041, height: 217 / 230 };
/** Space kept clear above and below the enlarged logo inside the header. */
const LOGO_CLEAR = 6;
/** The layout where the name is stacked above the portrait; there "Dr" is narrower than the logo. */
const STACKED = '(max-width:760px),(max-aspect-ratio:9 / 10)';
/** The least space kept between the logo, the menu and the Contact button: the header's own gap. */
const NAV_GAP = 24;
const LOGO_VARS = ['--fb-logo-s', '--fb-logo-x', '--fb-nav-x'];

/** Whether two elements of the header sit on the same row (below 1040px the menu wraps under). */
function sameRow(a: HTMLElement, b: HTMLElement) {
  return b.offsetWidth > 0 && Math.abs(a.offsetTop + a.offsetHeight / 2 - (b.offsetTop + b.offsetHeight / 2)) < a.offsetHeight;
}

/**
 * While the page is at the top, the header's Sagework logo is sized where it is so that it spans
 * "Dr", from the left edge of the D to the right edge of the r: enlarged on most screens, a touch
 * smaller on the narrowest landscape ones. The menu beside it slides right, as
 * far as the Contact button allows, to make room; where there is still not enough, the logo grows
 * only as far as the menu. It never grows taller than the header (only the widest screens, around
 * 2400px and up, reach that). This measures them all and sets --fb-logo-x, --fb-logo-s and --fb-nav-x
 * on the root, with the class fb-logo; media.css moves and scales the logo and the menu, and puts
 * them back once the page scrolls. Positions are taken in the header's own coordinates, from
 * offsetLeft, which transforms do not change.
 */
function useLogoOverName(name: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = document.documentElement;
    const stacked = window.matchMedia(STACKED);
    const ctx = document.createElement('canvas').getContext('2d');
    let live = true;
    const reset = () => {
      root.classList.remove('fb-logo');
      LOGO_VARS.forEach((v) => root.style.removeProperty(v));
    };

    const place = () => {
      const heading = name.current;
      const nav = document.querySelector<HTMLElement>('.nav');
      const link = nav?.querySelector<HTMLElement>('.logo');
      const logo = link?.querySelector<HTMLElement>('.brand-logo');
      const [d, r] = heading?.querySelectorAll<HTMLElement>('.ln .ch') ?? [];
      if (!live) return;
      if (!heading || !nav || !link || !logo || !d || !r || !ctx || stacked.matches) return reset();

      // the letters' boxes include their side bearings: measure the ink itself
      const style = getComputedStyle(heading);
      ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const left = heading.getBoundingClientRect().left - nav.getBoundingClientRect().left;
      const inkLeft = left + d.offsetLeft - ctx.measureText('D').actualBoundingBoxLeft;
      const inkRight = left + r.offsetLeft + ctx.measureText('r').actualBoundingBoxRight;

      const links = nav.querySelector<HTMLElement>('.links');
      const cta = nav.querySelector<HTMLElement>('.nav-cta');
      let limit = cta && sameRow(link, cta) ? cta.offsetLeft - NAV_GAP : nav.offsetWidth - NAV_GAP;
      let navShift = 0;
      if (links && sameRow(link, links)) {
        const room = Math.max(0, limit - (links.offsetLeft + links.offsetWidth));
        navShift = Math.min(room, Math.max(0, inkRight + NAV_GAP - links.offsetLeft));
        limit = links.offsetLeft + navShift - NAV_GAP;
      }

      // it stays inside the header: on the widest screens "Dr" is taller than the header allows
      const middle = link.offsetTop + link.offsetHeight / 2;
      const headroom = 2 * Math.min(middle, nav.clientHeight - middle) - 2 * LOGO_CLEAR;
      const width = logo.offsetWidth;
      const scale = Math.min(
        (Math.min(inkRight, limit) - inkLeft) / (width * LOGO_INK.width),
        headroom / (logo.offsetHeight * LOGO_INK.height),
      );
      // somewhat smaller than its own size is fine; much smaller and it is left alone
      if (scale < 0.7) return reset();
      const shift = inkLeft - link.offsetLeft - scale * width * LOGO_INK.left;
      root.style.setProperty('--fb-logo-s', scale.toFixed(4));
      root.style.setProperty('--fb-logo-x', `${shift.toFixed(2)}px`);
      root.style.setProperty('--fb-nav-x', `${navShift.toFixed(2)}px`);
      root.classList.add('fb-logo');
    };

    document.fonts.ready.then(place);
    window.addEventListener('resize', place);
    return () => {
      live = false;
      window.removeEventListener('resize', place);
      reset();
    };
  }, [name]);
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
 * Opens the About page like a magazine cover: her name runs across the top as the masthead, in
 * raised letters, under the header's logo enlarged to span "Dr", and her seated portrait, shown
 * whole, stands in front of it right of centre, with her head between "Shruti" and "Pai". Her role
 * and her titles, one under another, are at the left, under the name. The photo's studio backdrop
 * is removed in the browser first. On phones and portrait tablets the name comes first, then the
 * portrait, then the role and titles. The name comes into focus letter by letter, then light passes
 * across it. The portrait fades in once its cut-out is ready.
 */
export function FounderBanner() {
  const ref = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const [play, setPlay] = useState(false);
  const [shown, setShown] = useState(false);
  const show = useCallback(() => setShown(true), []);
  useLogoOverName(nameRef);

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
      <h2 className="fbanner-name" aria-label="Dr Shruti Pai" ref={nameRef}>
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
        <p className="label">Founder Director</p>
        <ul className="fbanner-titles">
          {TITLES.map((title) => (
            <li key={title}>{title}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
