import { LEAF_PATH } from '../../data/leaf';

interface LeafMarkProps {
  className: string;
  /** Where the leaf sits when its box is wider than the leaf, as in SVG preserveAspectRatio. */
  align?: 'xMidYMid' | 'xMaxYMid';
}

/** The logo's leaf. At stroke-width 30 it has the logo's stroke weight. Style it with CSS. */
export function LeafMark({ className, align = 'xMidYMid' }: LeafMarkProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 218 464"
      preserveAspectRatio={`${align} meet`}
      aria-hidden="true"
    >
      <path pathLength={1000} d={LEAF_PATH} />
    </svg>
  );
}
