import type { ReactNode } from 'react';
import { SHOW_PENDING_CONTENT } from '../../config/launch';

/** Content still waiting for approval: hidden everywhere once SHOW_PENDING_CONTENT is off. */
export function Pending({ children }: { children: ReactNode }) {
  return SHOW_PENDING_CONTENT ? children : null;
}

interface ContentToComeProps {
  /** What belongs here. */
  title: string;
  /** Who supplies it, per the deck. Kept for the team's reference; not shown on the page. */
  owner: string;
  children?: ReactNode;
}

/** A clearly marked gap for copy that has not been written or approved yet. */
export function ContentToCome({ title, children }: ContentToComeProps) {
  return (
    <div className="mb-5 last:mb-0 rounded-[18px] border-[1.5px] border-dashed border-[#CDB77A] bg-[#FBF8EF] px-5.5 py-5 in-[.bg-paper]:bg-white">
      <p className="m-0 font-display text-[1.15rem] leading-[1.3] font-medium tracking-[-.02em]">{title}</p>
      {children && <div className="mt-1.5 text-[.88rem] text-muted">{children}</div>}
    </div>
  );
}
