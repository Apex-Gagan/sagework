import type { ReactNode } from 'react';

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
      className={wide ? 'hero hero-wide' : 'hero'}
      style={compact ? { paddingBottom: '40px' } : undefined}
    >
      <div className="wrap two" style={{ alignItems: wide ? 'start' : 'end', rowGap: 0 }}>
        {wide ? (
          <>
            <p className="label" style={{ gridColumn: '1 / -1' }}>
              {label}
            </p>
            <h1 className="d2 c-l">{title}</h1>
          </>
        ) : (
          <div style={{ gridColumn: '1 / span 9' }}>
            <p className="label">{label}</p>
            <h1 className="d1">{title}</h1>
          </div>
        )}
        {(lede || children) && (
          <div className={wide ? 'c-r' : undefined} style={wide ? undefined : { gridColumn: '1 / span 6' }}>
            {lede && <p className="lede">{lede}</p>}
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
