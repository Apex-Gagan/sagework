import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from '../../components/navigation/Link';
import { SenseFigure } from '../../components/senses/SenseFigure';
import { SenseVideo } from '../../components/senses/SenseVideo';
import { SHOW_PENDING_CONTENT } from '../../config/launch';
import { CONTENT } from '../../data/content';
import { SENSES, type SenseKey } from '../../data/senses';
import { cx } from '../../lib/classes';
import { scrollBehavior } from '../../lib/motion';
import { useInView } from '../../lib/useInView';
import { sectionId } from '../../routing/views';

/**
 * Each sense's figure (sense_stats in the database). The brief asks for every source to be confirmed
 * before the site goes live, so one without its source is shown only with the unfinished parts.
 */
const FIGURES = new Map(
  (CONTENT.senseStats ?? [])
    .filter((stat) => stat.sourceUrl || SHOW_PENDING_CONTENT)
    .map((stat) => [stat.sense, stat]),
);

/** How far the page scrolls for each sense while the section is held, as a share of the screen. */
const STEP = 0.7;
const WIDE = '(min-width: 901px)';

const navHeight = () =>
  parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--navh')) || 73;

/**
 * Whether the list sits beside the film (wide), and whether the screen is tall enough to hold the
 * section in place while its senses open one by one (pinned). Narrower screens hold a compact
 * version: the film, the five names in a row, and the open sense.
 */
function useStage(content: RefObject<HTMLDivElement | null>) {
  const [stage, setStage] = useState({ wide: true, pinned: false });

  useLayoutEffect(() => {
    const wideScreen = window.matchMedia(WIDE);
    const check = () => {
      const wide = wideScreen.matches;
      const room = window.innerHeight - navHeight();
      const need = wide ? 560 : ((Math.min(window.innerWidth, 1360) - 48) * 3) / 4 + 380;
      setStage({ wide, pinned: room >= need });
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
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

/**
 * The Five Senses, within Our Expertise: what Sagework looks at for each, beside the film of the
 * one chosen. The chosen sense opens to show its figure, which counts up.
 *
 * Where the screen allows, the section stays in place as the page scrolls, and each sense opens in
 * turn, Sight to Touch; after Touch the page moves on. Choosing a sense scrolls to its turn. Where it
 * does not fit, a sense is chosen by tapping it. The full scientific text and its references are in
 * Knowledge (SensesExplainer).
 */
export function FiveSensesSection() {
  const [current, setCurrent] = useState<SenseKey>('sight');
  const [listRef, seen] = useInView<HTMLDivElement>(0.3);
  const trackRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const { wide, pinned } = useStage(contentRef);
  const compact = pinned && !wide;

  // How far the held section has been scrolled through: its share of the track, in 0 to 1.
  const travel = (track: HTMLDivElement) => track.offsetHeight - (window.innerHeight - navHeight());

  useEffect(() => {
    const track = trackRef.current;
    if (!pinned || !track) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const through = (navHeight() - track.getBoundingClientRect().top) / travel(track);
      const index = Math.min(SENSES.length - 1, Math.max(0, Math.floor(through * SENSES.length)));
      setCurrent(SENSES[index].key);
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
  }, [pinned]);

  const choose = (key: SenseKey) => {
    const track = trackRef.current;
    if (!pinned || !track) {
      setCurrent(key);
      return;
    }
    // to the middle of that sense's turn
    const index = SENSES.findIndex((sense) => sense.key === key);
    const start = track.getBoundingClientRect().top + window.scrollY - navHeight();
    window.scrollTo({
      top: start + ((index + 0.5) / SENSES.length) * travel(track),
      behavior: scrollBehavior,
    });
  };

  return (
    <section id={sectionId('about', 'five-senses')} className="anchor sec">
      <div className="wrap">
        <div className="head">
          <div>
            <p className="label">The Five Senses</p>
            <h2 className="d2">Designing for the way people experience places</h2>
          </div>
          <p>
            Sagework examines sensory conditions as part of human systems design, considering how
            they influence the experience and usability of environments.
          </p>
        </div>
      </div>
      {/* While held, the track is as tall as the screen plus a turn for each sense. */}
      <div
        ref={trackRef}
        style={
          pinned
            ? { height: `calc(100svh - var(--navh, 73px) + ${SENSES.length * STEP * 100}svh)` }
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
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-center gap-[clamp(24px,5vw,80px)] max-lg:grid-cols-1">
              <div ref={listRef}>
                {compact && (
                  <div className="flex border-b border-line" role="group" aria-label="The five senses">
                    {SENSES.map(({ key, name }) => (
                      <button
                        key={key}
                        className={cx(
                          'relative flex-1 py-2.5 text-[.95rem] font-medium transition-[color]',
                          'after:absolute after:inset-x-1 after:-bottom-px after:h-0.5 after:origin-left after:bg-lime after:transition-transform after:duration-450 after:ease-soft',
                          key === current ? 'text-ink' : 'text-muted after:scale-x-0',
                        )}
                        aria-pressed={key === current}
                        onClick={() => choose(key)}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                )}
                <div className={cx(!compact && 'border-t border-line')}>
                  {SENSES.map(({ key, name, considers }) => {
                    const chosen = key === current;
                    const figure = FIGURES.get(key);
                    return (
                      <div
                        key={key}
                        className={cx(
                          'relative',
                          // the compact version shows only the open sense, under the names
                          compact
                            ? !chosen && 'hidden'
                            : [
                                'border-b border-line',
                                // the line under the one chosen
                                'after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:origin-left after:bg-lime after:transition-transform after:duration-450 after:ease-soft',
                                !chosen && 'after:scale-x-0',
                              ].join(' '),
                        )}
                      >
                        <button
                          className={cx(
                            'group grid w-full grid-cols-[minmax(84px,.42fr)_minmax(0,1fr)] items-baseline gap-x-5 gap-y-1 text-left text-ink-2',
                            compact ? 'pt-4 pb-3' : pinned ? 'py-3.5' : 'py-5',
                          )}
                          aria-pressed={chosen}
                          aria-controls={figure ? `figure-${key}` : undefined}
                          onClick={() => choose(key)}
                        >
                          <span
                            className={cx(
                              'd3 m-0 transition-[color] group-hover:text-ink',
                              chosen ? 'text-ink' : 'text-muted',
                            )}
                          >
                            {name}
                          </span>
                          <span>{considers}</span>
                        </button>
                        {figure && (
                          <div
                            id={`figure-${key}`}
                            className={cx(
                              'grid transition-[grid-template-rows] duration-600 ease-soft',
                              chosen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                            )}
                            inert={!chosen}
                          >
                            <div className="overflow-hidden">
                              <SenseFigure stat={figure} run={chosen && seen} tight={pinned} />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              <SenseVideo key={current} sense={current} />
            </div>
          </div>
        </div>
      </div>
      <div className="wrap">
        <div className="mt-[clamp(36px,4vw,64px)] flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <p className="lede m-0 text-ink">
            We assess sensory conditions in relation to the people, activities and operational
            requirements of each setting.
          </p>
          <Link to="knowledge" section="five-senses" className="ul">
            Supporting evidence <span className="arr">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
