import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CONTENT } from '../../data/content';
import { cx } from '../../lib/classes';
import { imageUrl } from '../../lib/imageUrl';
import { scrollBehavior } from '../../lib/motion';
import { scrollToElement } from '../../lib/scroll';
import { sectionId } from '../../routing/views';

/** Wide enough for the five side by side, one open; narrower screens have cards. */
const WIDE = '(min-width: 1101px)';
/** How far the page scrolls for each personality while the section is held, as a share of the screen. */
const STEP = 0.7;
/** How long the mouse rests on a closed portrait before it opens, where the section is not held. */
const HOVER_MS = 160;

/** From the 28 Sep 2026 pilot deck, Decision 04: Character. */
const WILL = [
  'Simplify science with context',
  'Tell stories from real life',
  'Offer suggestions and solutions women can try safely',
  'Build empathetic conversations and a supportive community',
  'Refer to qualified care when needed',
];
const WILL_NOT = [
  'Diagnose disease or change medication',
  'Promise cures or certainty',
  'Use fear to drive attention',
  'Promote restrictive diets',
  'Chase unsupported health trends',
  'Become a news reporter or cooking channel',
  'Use trendy jargon or preach as absolute truth',
];

const pad = (value: number) => String(value).padStart(2, '0');
const shortName = (name: string) => name.replace(/^The /, '');

const navHeight = () =>
  parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--navh')) || 73;

/**
 * Whether the five stand side by side (wide), and whether the screen is tall enough to hold them in
 * place while they open one by one (pinned): the row of portraits on wide screens, the names and a
 * card on narrower ones (gutsy.css sizes both).
 */
function useStage(content: RefObject<HTMLDivElement | null>) {
  const [stage, setStage] = useState(() => ({ wide: window.matchMedia(WIDE).matches, pinned: false }));

  useLayoutEffect(() => {
    const wideScreen = window.matchMedia(WIDE);
    const check = () => {
      const wide = wideScreen.matches;
      const room = window.innerHeight - navHeight();
      const need = wide
        ? Math.min(600, Math.max(470, window.innerWidth * 0.42)) + 48
        : (Math.min(window.innerWidth * 0.8, 360) * 16) / 9 + 96;
      setStage({ wide, pinned: room >= need });
    };
    check();
    window.addEventListener('resize', check);
    wideScreen.addEventListener('change', check);
    return () => {
      window.removeEventListener('resize', check);
      wideScreen.removeEventListener('change', check);
    };
  }, []);

  // Held, it must fit the screen with room to spare; where it does not, it is not held.
  useLayoutEffect(() => {
    const held = content.current;
    if (stage.pinned && held && held.offsetHeight > window.innerHeight - navHeight() - 24) {
      setStage((now) => ({ ...now, pinned: false }));
    }
  }, [stage, content]);

  return stage;
}

interface Props {
  /** A personality picked in the hero: she opens, and the page comes to her. */
  pick: { index: number } | null;
}

/**
 * DrGutsy's five personalities, each with her portrait, then what DrGutsy will and will not do.
 *
 * Wide screens show the five side by side with one open; narrower ones show one card at a time,
 * with the names above. Where the screen allows, the section stays in place as the page scrolls and
 * each personality opens in turn, The Listener first; after the last, the page moves on. Picking
 * one scrolls to her turn. Where it does not fit, a click (or a resting mouse) opens one on wide
 * screens, and the cards are swiped.
 */
export function GutsyPersonalities({ pick }: Props) {
  const people = CONTENT.gutsyPersonalities;
  const count = people.length;
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const hoverTimer = useRef(0);
  const { wide, pinned } = useStage(contentRef);
  /** The card in view changed because the visitor swiped: leave the row where they put it. */
  const swiped = useRef(false);
  const activeRef = useRef(active);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  // How far the held section scrolls: the track, less the screen it is held in.
  const travel = (track: HTMLDivElement) => track.offsetHeight - (window.innerHeight - navHeight());

  // Held: how far the page has scrolled through the track decides who is open.
  useEffect(() => {
    const track = trackRef.current;
    if (!pinned || !track || !count) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const through = (navHeight() - track.getBoundingClientRect().top) / travel(track);
      setActive(Math.min(count - 1, Math.max(0, Math.floor(through * count))));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [pinned, count]);

  /** Open a personality: while held, by scrolling to the middle of her turn. */
  const choose = (index: number) => {
    const track = trackRef.current;
    if (!pinned || !track) {
      setActive(index);
      return false;
    }
    const start = track.getBoundingClientRect().top + window.scrollY - navHeight();
    window.scrollTo({ top: start + ((index + 0.5) / count) * travel(track), behavior: scrollBehavior });
    return true;
  };
  const chooseRef = useRef(choose);
  useEffect(() => {
    chooseRef.current = choose;
  });

  // Picked in the hero.
  useEffect(() => {
    if (!pick) return;
    if (!chooseRef.current(pick.index)) {
      scrollToElement(document.getElementById(sectionId('drgutsy', 'personalities')));
    }
  }, [pick]);

  // Cards: keep the open one's name in view above them.
  useEffect(() => {
    const chips = chipsRef.current;
    const chip = chips?.children[active] as HTMLElement | undefined;
    if (wide || !chips || !chip) return;
    const offset = chip.getBoundingClientRect().left - chips.getBoundingClientRect().left;
    const left = chips.scrollLeft + offset - (chips.clientWidth - chip.clientWidth) / 2;
    chips.scrollTo({ left, behavior: scrollBehavior });
  }, [active, wide]);

  // Cards: bring the open one to the middle of the row.
  useEffect(() => {
    if (wide) return;
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    const row = rowRef.current;
    const card = cardRefs.current[active];
    if (!row || !card) return;
    const offset = card.getBoundingClientRect().left - row.getBoundingClientRect().left;
    const left = row.scrollLeft + offset - (row.clientWidth - card.clientWidth) / 2;
    if (Math.abs(row.scrollLeft - left) > 8) row.scrollTo({ left, behavior: scrollBehavior });
  }, [active, wide]);

  // Cards that are swiped, where the section is not held: the one in the middle is open.
  useEffect(() => {
    if (wide || pinned) return;
    const row = rowRef.current;
    if (!row) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.find((entry) => entry.isIntersecting);
        if (!seen) return;
        const index = cardRefs.current.indexOf(seen.target as HTMLElement);
        if (index >= 0 && index !== activeRef.current) {
          swiped.current = true;
          setActive(index);
        }
      },
      { root: row, threshold: 0.75 },
    );
    cardRefs.current.forEach((card) => card && observer.observe(card));
    return () => observer.disconnect();
  }, [wide, pinned]);

  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  if (!count) return null;

  return (
    <section id={sectionId('drgutsy', 'personalities')} className="anchor sec bg-paper">
      <div className="wrap">
        <div className="head">
          <div>
            <p className="label">
              <span>
                <span className="normal-case">DrGutsy</span> and her five personalities
              </span>
            </p>
            <h2 className="d2">Five personalities. One integrated identity.</h2>
          </div>
          <p>
            Together, they demonstrate how DrGutsy thinks, investigates, understands, integrates and
            responds.
          </p>
        </div>
      </div>

      {/* While held, the track is as tall as the screen plus a turn for each personality. */}
      <div
        ref={trackRef}
        style={
          pinned
            ? { height: `calc(100svh - var(--navh, 73px) + ${count * STEP * 100}svh)` }
            : undefined
        }
      >
        <div
          className={cx(
            pinned &&
              'sticky top-[var(--navh,73px)] flex h-[calc(100svh-var(--navh,73px))] items-center',
          )}
        >
          <div className="wrap w-full" ref={contentRef}>
            <div ref={chipsRef} className="gp-chips" role="group" aria-label="The five personalities">
              {people.map(({ name }, index) => (
                <button
                  key={name}
                  type="button"
                  aria-current={index === active}
                  onClick={() => choose(index)}
                >
                  <span>{pad(index + 1)}</span>
                  {shortName(name)}
                </button>
              ))}
            </div>

            <div ref={rowRef} className={cx('gp-row', pinned && 'held')}>
              {people.map(
                ({ name, alsoCalled, drivenBy, personality, aura, perception, image }, index) => {
                  const open = index === active;
                  const copyId = `gp-copy-${index}`;
                  return (
                    <article
                      key={name}
                      ref={(element) => {
                        cardRefs.current[index] = element;
                      }}
                      className={open ? 'gp on' : 'gp'}
                      aria-labelledby={`${copyId}-name`}
                      onPointerEnter={(event) => {
                        if (!wide || pinned || open || event.pointerType !== 'mouse') return;
                        window.clearTimeout(hoverTimer.current);
                        hoverTimer.current = window.setTimeout(() => setActive(index), HOVER_MS);
                      }}
                      onPointerLeave={() => window.clearTimeout(hoverTimer.current)}
                    >
                      <div className="gp-media">
                        <img
                          src={imageUrl(image)}
                          alt={`DrGutsy as ${name}`}
                          loading="lazy"
                          decoding="async"
                        />
                        <span className="gp-shade" aria-hidden="true" />
                        <span className="gp-num" aria-hidden="true">
                          {pad(index + 1)}
                        </span>
                        <span className="gp-vname" aria-hidden="true">
                          {name}
                        </span>
                      </div>
                      <div className="gp-text">
                        <div
                          className="gp-copy"
                          id={copyId}
                          aria-hidden={wide && !open ? true : undefined}
                        >
                          <p className="gp-driven">
                            <b>{pad(index + 1)}</b>
                            Driven by {drivenBy.toLowerCase()}
                          </p>
                          <h3 className="d3" id={`${copyId}-name`}>
                            {name}
                          </h3>
                          {alsoCalled && <p className="gp-aka">{alsoCalled}</p>}
                          <dl className="gp-dl">
                            <div>
                              <dt>Personality</dt>
                              <dd>{personality}</dd>
                            </div>
                            <div className="gp-aura">
                              <dt>Aura</dt>
                              <dd>{aura}</dd>
                            </div>
                          </dl>
                          <blockquote className="gp-quote">“{perception}”</blockquote>
                        </div>
                      </div>
                      {wide && (
                        <button
                          type="button"
                          className="gp-hit"
                          aria-expanded={open}
                          aria-controls={copyId}
                          aria-label={name}
                          onClick={() => choose(index)}
                        />
                      )}
                    </article>
                  );
                },
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="wrap">
        <div className="mt-[clamp(40px,5vw,72px)] grid grid-cols-2 gap-4 max-md:grid-cols-1">
          <div className="rounded-card bg-white p-[clamp(24px,3vw,40px)]">
            <h3 className="h4 mb-4">
              <span className="normal-case">DrGutsy</span> will
            </h3>
            <ul className="gw">
              {WILL.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-card bg-white p-[clamp(24px,3vw,40px)]">
            <h3 className="h4 mb-4">
              <span className="normal-case">DrGutsy</span> will not
            </h3>
            <ul className="gw not">
              {WILL_NOT.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
