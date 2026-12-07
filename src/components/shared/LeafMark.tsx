interface LeafMarkProps {
  className: string;
  /** Where the leaf sits when its box is wider than the leaf, as in SVG preserveAspectRatio. */
  align?: 'xMidYMid' | 'xMaxYMid';
}

/**
 * The leaf from the Sagework logo (src/assets/brand-logo.png), traced from it: a stem rising into
 * the leaf's left edge, over the tip, and back down its right edge, stopping short of the stem.
 * Drawn from the stem up. At stroke-width 30 it has the logo's stroke weight. Style it with CSS.
 */
export function LeafMark({ className, align = 'xMidYMid' }: LeafMarkProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 218 464"
      preserveAspectRatio={`${align} meet`}
      aria-hidden="true"
    >
      <path
        pathLength={1000}
        d="M16.1 447.6 C17.7 444.1 21.7 439.9 25.7 426.3 C29.7 412.7 39 389.5 40.1 366 C41.2 342.4 32.7 309.8 32.1 284.8 C31.5 259.8 32.6 238.3 36.4 216 C40.1 193.6 46 172.7 54.5 150.8 C63 129 75 104.2 87.6 84.7 C100.2 65.1 116.2 44.8 130.3 33.4 C144.4 22 161.3 14.5 171.9 16.3 C182.6 18.1 189.4 29.3 194.4 44.1 C199.3 58.9 201.8 85 201.8 104.9 C201.8 124.9 198.5 144.4 194.4 163.7 C190.3 182.9 184.4 202.3 177.3 220.2 C170.2 238.2 160.4 256.7 151.7 271.5 C142.9 286.3 129.4 302.6 125 308.9"
      />
    </svg>
  );
}
