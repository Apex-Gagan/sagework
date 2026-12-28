import { useEffect, useState } from 'react';
import type { SenseStat } from '../../data/content';
import { cx } from '../../lib/classes';
import { prefersReducedMotion } from '../../lib/motion';

const COUNT_MS = 1400;

interface Parts {
  before: string;
  value: number;
  decimals: number;
  after: string;
}

/** The figure's number, how many decimals it has, and what comes before and after it ('%'). */
function parse(figure: string): Parts | null {
  const found = figure.match(/^([^\d]*)(\d+(?:\.(\d+))?)(.*)$/);
  if (!found) return null;
  return { before: found[1], value: Number(found[2]), decimals: found[3]?.length ?? 0, after: found[4] };
}

const format = (parts: Parts, value: number) =>
  `${parts.before}${value.toFixed(parts.decimals)}${parts.after}`;

/** Where the count starts: at nothing, unless there is nothing to count or motion is reduced. */
function first(figure: string) {
  const parts = parse(figure);
  return parts && !prefersReducedMotion ? format(parts, 0) : figure;
}

/** Counts up to the figure each time `run` turns on, and back to nothing when it turns off. */
function useCount(figure: string, run: boolean) {
  const [shown, setShown] = useState(() => first(figure));

  useEffect(() => {
    const parts = parse(figure);
    if (!parts || prefersReducedMotion) {
      setShown(figure);
      return;
    }
    if (!run) {
      setShown(format(parts, 0));
      return;
    }
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / COUNT_MS);
      setShown(t < 1 ? format(parts, parts.value * (1 - (1 - t) ** 4)) : figure);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [figure, run]);

  return shown;
}

/**
 * A sense's figure: the number counts up and a highlight sweeps under it, then the finding and the
 * design imperative rise in. It plays each time the sense is chosen (`run`).
 */
export function SenseFigure({ stat, run, tight = false }: { stat: SenseStat; run: boolean; tight?: boolean }) {
  const shown = useCount(stat.figure, run);
  const rise = (delay: string) =>
    cx(
      'transition-[opacity,translate] duration-700 ease-soft',
      delay,
      run ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0',
    );

  return (
    <div className={cx('grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-[clamp(18px,2.4vw,32px)] gap-y-3 pt-1 max-sm:grid-cols-1', tight ? 'pb-5' : 'pb-7')}>
      <p className="m-0 font-display leading-none font-medium tracking-[-.05em] text-forest tabular-nums">
        <span className="sr-only">{stat.figure}</span>
        <span
          aria-hidden="true"
          className={cx(
            'inline-block bg-[linear-gradient(var(--color-moss),var(--color-moss))] bg-no-repeat px-1 text-[clamp(3.2rem,6.2vw,5.4rem)] [background-position:0_86%]',
            'transition-[background-size] delay-300 duration-900 ease-soft',
            run ? '[background-size:100%_34%]' : '[background-size:0%_34%]',
          )}
        >
          {/* the final figure, unseen, keeps the width while the count grows */}
          <span className="grid">
            <span className="invisible col-start-1 row-start-1">{stat.figure}</span>
            <span className="col-start-1 row-start-1">{shown}</span>
          </span>
        </span>
      </p>
      <div className="min-w-0 pt-[clamp(4px,.8vw,12px)]">
        <p className={cx('mb-2 text-[.74rem] font-semibold tracking-[.1em] text-forest uppercase', rise('delay-200'))}>
          {stat.focus}
        </p>
        <p className={cx('mb-2.5 text-[.95rem] leading-[1.5] text-ink-2', rise('delay-300'))}>{stat.finding}</p>
        <p className={cx('m-0 font-semibold text-ink', rise('delay-500'))}>{stat.imperative}</p>
        {stat.sourceUrl && (
          <a
            className={cx('ul mt-3 text-[.82rem] text-muted', rise('delay-700'))}
            href={stat.sourceUrl}
            target="_blank"
            rel="noopener"
          >
            Source <span className="arr">↗</span>
          </a>
        )}
      </div>
    </div>
  );
}
