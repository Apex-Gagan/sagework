import type { ReactNode } from 'react';
import { cx } from '../../lib/classes';

interface PageHeroProps {
  label: string;
  title: ReactNode;
  lede?: ReactNode;
  children?: ReactNode;
  /** Tighter bottom spacing, for pages that continue straight into a bar or form. */
  compact?: boolean;
  /**
   * A longer statement, in two columns: the label across the top, then the headline at
   * section-heading size (d2) on the left and the introduction, several paragraphs, on the right,
   * starting level with it. Stacked on narrow screens.
   */
  wide?: boolean;
}

/** The opening block every inner page shares: label, headline, introduction, actions. */
export function PageHero({ label, title, lede, children, compact = false, wide = false }: PageHeroProps) {
  return (
    <div
      className={cx(
        'pt-[clamp(40px,5vw,72px)] [&_.lede+.lede]:mt-[1em]',
        compact ? 'pb-10' : 'pb-[clamp(56px,7vw,100px)]',
        // a longer statement: the headline on the left, the introduction level with it on the right
        wide ? '[&_.lede]:mt-0 [&_.lede]:max-w-none' : '[&_.lede]:mt-7',
      )}
    >
      <div className={cx('wrap two gap-y-0', wide ? 'items-start' : 'items-end')}>
        {wide ? (
          <>
            <p className="label col-span-full">{label}</p>
            <h1 className="d2 col-[1/span_5] m-0">{title}</h1>
          </>
        ) : (
          <div className="col-[1/span_9]">
            <p className="label">{label}</p>
            <h1 className="d1">{title}</h1>
          </div>
        )}
        {(lede || children) && (
          <div className={wide ? 'col-[7/span_6] max-lg:mt-7' : 'col-[1/span_6]'}>
            {lede && <p className="lede">{lede}</p>}
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
