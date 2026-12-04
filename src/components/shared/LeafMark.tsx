interface LeafMarkProps {
  className: string;
  /** Where the leaf sits when its box is wider than the leaf, as in SVG preserveAspectRatio. */
  align?: 'xMidYMid' | 'xMaxYMid';
}

/** The leaf stroke from the Sagework brand mark. Style it with CSS (stroke, width). */
export function LeafMark({ className, align = 'xMidYMid' }: LeafMarkProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 320 620"
      preserveAspectRatio={`${align} meet`}
      aria-hidden="true"
    >
      <path
        pathLength={1000}
        d="M74 604 C44 532 44 440 74 368 C114 268 174 126 230 64 C266 24 304 42 296 100 C287 168 236 240 154 310"
      />
    </svg>
  );
}
