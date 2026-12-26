import { useEffect, useRef, useState } from 'react';
import { Link } from '../../components/navigation/Link';
import { referenceId, References } from '../../components/senses/References';
import { SenseBar } from '../../components/senses/SenseBar';
import { SenseVideo } from '../../components/senses/SenseVideo';
import { REFERENCES } from '../../data/references';
import { scrollToElement } from '../../lib/scroll';
import { cx } from '../../lib/classes';

const SECTION = `scroll-mt-[calc(var(--navh,73px)+16px)] border-t border-line
  py-[clamp(64px,8vw,120px)] first-of-type:border-t-0`;
const GRID = `wrap grid grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] items-center
  gap-[clamp(28px,5vw,80px)] max-lg:grid-cols-1`;
const BOX = 'my-5.5 flex flex-col gap-3.5 rounded-card bg-paper p-7.5';
const FINDING = `font-display text-[clamp(2.6rem,5vw,4.4rem)] leading-none font-medium
  tracking-[-.05em] text-forest`;

const HIGHLIGHT_MS = 1800;

/**
 * The science of the Five Senses in full: how the environment communicates with the body, with a
 * film for each sense and the numbered references. About has the short design lens.
 */
export function SensesExplainer() {
  const [highlighted, setHighlighted] = useState<ReadonlySet<number>>(new Set());
  const timers = useRef(new Set<number>());

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const showReference = (id: number) => {
    scrollToElement(document.getElementById(referenceId(id)), 160);
    setHighlighted((current) => new Set(current).add(id));
    const timer = window.setTimeout(() => {
      timers.current.delete(timer);
      setHighlighted((current) => new Set([...current].filter((other) => other !== id)));
    }, HIGHLIGHT_MS);
    timers.current.add(timer);
  };

  return (
    <div>
      {/* The bar stays in view only while the five senses are. */}
      <div>
        <SenseBar />
        <section className={SECTION} id="s-sight">
          <div className={GRID}>
            <div>
              <p className="label">01 · Sight</p>
              <h3 className="d2">Light that supports the activity.</h3>
              <p>
                Light supports vision and also carries information about time of day. Glare,
                contrast, visual complexity and access to daylight all deserve attention when
                designing a space.
              </p>
              <div className={BOX}>
                <div className={FINDING}>Day · Evening · Night</div>
                <p className="m-0 text-[.95rem] text-ink-2">
                  An international expert consensus provides separate recommendations for daytime,
                  evening and night-time light exposure in healthy adults, supporting light as a
                  timed biological input.
                  <References ids={[1]} onSelect={showReference} />
                </p>
                <span className="text-[.8rem] text-muted">Source: PLOS Biology</span>
              </div>
              <p className="text-muted">
                For organisations, the starting point is to assess lighting where people actually
                work, learn or rest, then address glare and task visibility.
              </p>
            </div>
            <SenseVideo sense="sight" />
          </div>
        </section>
        <section className={SECTION} id="s-sound">
          <div className={GRID}>
            <div>
              <p className="label">02 · Sound</p>
              <h3 className="d2">Acoustics with consequences.</h3>
              <p>
                Sound can support communication or compete with it. Its source, duration and
                predictability matter, alongside its volume.
              </p>
              <div className={BOX}>
                <div className={FINDING}>8%</div>
                <p className="m-0 text-[.95rem] text-ink-2">
                  Higher relative risk of developing ischaemic heart disease for each 10 dB increase
                  in long-term road-traffic noise exposure, in a WHO-commissioned systematic review.
                  This population-level association is specific to that exposure and outcome.
                  <References ids={[2]} onSelect={showReference} />
                </p>
                <span className="text-[.8rem] text-muted">Source: WHO-commissioned systematic review</span>
              </div>
              <p className="text-muted">
                Within organisations, we examine avoidable noise, speech clarity, privacy and the
                separation of activities that make competing acoustic demands.
              </p>
            </div>
            <SenseVideo sense="sound" />
          </div>
        </section>
        <section className={SECTION} id="s-smell">
          <div className={GRID}>
            <div>
              <p className="label">03 · Smell</p>
              <h3 className="d2">The biology of scent and association.</h3>
              <p>
                Smell helps us recognise food, places and familiar experiences. It is closely
                connected with memory and emotion, yet responses to the same odour can differ
                considerably. A screen cannot carry scent, so notice what your memory supplies as
                you choose each one.
              </p>
              <div className={BOX}>
                <div className={FINDING}>2004</div>
                <p className="m-0 text-[.95rem] text-ink-2">
                  Richard Axel and Linda Buck received the Nobel Prize in Physiology or Medicine for
                  discoveries explaining odour receptors and the organisation of the olfactory
                  system.
                  <References ids={[3]} onSelect={showReference} />
                </p>
                <span className="text-[.8rem] text-muted">Source: nobelprize.org</span>
              </div>
              <p className="text-muted">
                In practice, Sagework begins with odour sources, ventilation and the needs of the
                people exposed. A pleasant scent alone does not establish a health benefit.
              </p>
            </div>
            <SenseVideo sense="smell" />
          </div>
        </section>
        <section className={SECTION} id="s-taste">
          <div className={GRID}>
            <div>
              <p className="label">04 · Taste</p>
              <h3 className="d2">Food choices begin with the food environment.</h3>
              <p>
                Flavour combines taste with smell, texture, temperature and expectation. Food choice
                also depends on what is available, affordable, convenient and culturally familiar.
              </p>
              <div className={BOX}>
                <div className={FINDING}>11.5%</div>
                <p className="m-0 text-[.95rem] text-ink-2">
                  Reduction in calories purchased from targeted food categories when availability
                  and portion sizes changed, in a randomised trial across 19 workplace cafeterias.
                  The study measured purchases, not consumption or weight loss.
                  <References ids={[4]} onSelect={showReference} />
                </p>
                <span className="text-[.8rem] text-muted">Source: PLOS</span>
              </div>
              <p className="text-muted">
                Sagework connects sensory appeal with nutrition, food provision and operational
                feasibility, considering the needs of the population being served.
              </p>
            </div>
            <SenseVideo sense="taste" />
          </div>
        </section>
        <section className={SECTION} id="s-touch">
          <div className={GRID}>
            <div>
              <p className="label">05 · Touch</p>
              <h3 className="d2">Contact and physical comfort.</h3>
              <p>
                We encounter environments through seating, surfaces, materials and movement.
                Temperature and airflow add to the experience of physical comfort.
              </p>
              <div className={BOX}>
                <div className={FINDING}>137 studies</div>
                <p className="m-0 text-[.95rem] text-ink-2">
                  In a 2024 meta-analysis, defined touch interventions showed benefits for outcomes
                  including pain and anxiety. Those findings concern the interventions studied, not
                  a general effect of interior materials. The 2021 Nobel Prize recognised
                  discoveries concerning temperature and touch receptors.
                  <References ids={[6, 5]} onSelect={showReference} />
                </p>
                <span className="text-[.8rem] text-muted">Source: Nature Human Behaviour · nobelprize.org</span>
              </div>
              <p className="text-muted">
                For environmental design, we examine usability, physical comfort and opportunities
                for adjustment. Where interpersonal touch is relevant to care, consent, training and
                context are essential.
              </p>
            </div>
            <SenseVideo sense="touch" />
          </div>
        </section>
      </div>

      <div className="sec bg-paper">
        <div className="wrap two">
          <div className="col-[1/span_5]">
            <p className="label">The senses work together</p>
            <h3 className="d2">A space is experienced as a whole.</h3>
            <p className="text-muted">
              Light, conversation, temperature, odour and physical comfort can reinforce one another
              or create competing demands. The same setting may also affect people differently, by
              age, health, sensory sensitivity and task.
            </p>
          </div>
          <div className="col-[7/span_6]">
            <p className="label">The SAGE Triad: three connected lenses</p>
            <div className="border-t border-line">
              <div className="border-b border-line py-5.5">
                <h4 className="h4">Biology</h4>
                <p className="m-0 text-muted">
                  Considers the people receiving sensory input and how their needs and responses may
                  differ.
                </p>
              </div>
              <div className="border-b border-line py-5.5">
                <h4 className="h4">Environment</h4>
                <p className="m-0 text-muted">
                  Examines the conditions they encounter, including light, sound, odour, food and
                  physical comfort.
                </p>
              </div>
              <div className="border-b border-line py-5.5">
                <h4 className="h4">Behaviour</h4>
                <p className="m-0 text-muted">
                  Considers what those conditions encourage, interrupt or make easier to sustain.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="sec">
        <div className="wrap two">
          <div className="col-[1/span_5]">
            <p className="label">From understanding to implementation</p>
            <h3 className="d2">A change is useful when it can be implemented and evaluated.</h3>
            <Link
              to="approach"
              section="sage-os"
              className="ul mt-8"
            >
              How SAGE OS structures the work <span className="arr">→</span>
            </Link>
          </div>
          <div className="col-[7/span_6]">
            <p className="lede text-ink">
              Depending on the setting: lighting adjustments, acoustic zoning, odour-source
              management, changes to food provision or greater personal control over physical
              comfort.
            </p>
            <p className="text-muted">
              Measures may include task visibility, speech intelligibility, reported comfort, food
              purchasing patterns, satisfaction and food waste. Clinical or productivity outcomes
              require an evaluation designed to test those outcomes directly.
            </p>
          </div>
        </div>
      </div>

      <div className="sec-s bg-paper">
        <div className="wrap two">
          <div className="col-[1/span_4]">
            <p className="label">References</p>
            <Link
              to="knowledge"
              section="white-papers"
              className="mt-2 flex min-w-0 flex-col justify-between gap-8 rounded-[26px] bg-sand p-7 transition-transform duration-400 ease-soft hover:-translate-y-1"
            >
              <div>
                <p className="label">White Paper 02</p>
                <h4 className="h4">The Biology of the Five Senses</h4>
              </div>
              <span className="ul self-start">
                White papers <span className="arr">→</span>
              </span>
            </Link>
          </div>
          <div className="col-[6/span_7]">
            <ol className="grid gap-2.5 text-[.88rem] text-ink-2 [counter-reset:reference]">
              {REFERENCES.map((reference, i) => (
                <li
                  key={reference}
                  id={referenceId(i + 1)}
                  className={cx(
                    'grid grid-cols-[32px_1fr] gap-2 rounded-lg p-1.5 transition-[background] duration-600 [counter-increment:reference]',
                    'before:font-semibold before:text-forest before:content-[counter(reference)]',
                    highlighted.has(i + 1) && 'bg-white',
                  )}
                >
                  {reference}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
