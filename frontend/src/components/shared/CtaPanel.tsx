import type { ReactNode } from 'react';
import { LeafMark } from './LeafMark';

/** Closing call-to-action panel with the brand leaf behind it. */
export function CtaPanel({ children }: { children: ReactNode }) {
  return (
    <div className="cta">
      <LeafMark className="cta-leaf" align="xMaxYMid" />
      {children}
    </div>
  );
}
