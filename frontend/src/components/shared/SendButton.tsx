import type { ReactNode } from 'react';
import { cx } from '../../lib/classes';

/**
 * A form's send button. While the form is being sent it cannot be pressed again, and shows a
 * spinner and "Sending…" in place of its words, at the same width, so nothing moves. Screen readers
 * hear "Sending" too. Under reduced motion the spinner stands still.
 */
export function SendButton({
  sending,
  className,
  children,
}: {
  sending: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <>
      <button
        type="submit"
        className={cx('btn disabled:cursor-progress disabled:opacity-85', className)}
        disabled={sending}
        aria-busy={sending || undefined}
      >
        <span className="grid">
          <span className={cx('col-start-1 row-start-1 inline-flex items-center gap-2.5', sending && 'invisible')}>
            {children}
          </span>
          {sending && (
            <span className="col-start-1 row-start-1 inline-flex items-center justify-center gap-2.5">
              <svg className="size-4.5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeOpacity=".25" strokeWidth="2.5" />
                <path d="M21.5 12A9.5 9.5 0 0 0 12 2.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
              Sending…
            </span>
          )}
        </span>
      </button>
      <span className="sr-only" role="status">
        {sending ? 'Sending' : ''}
      </span>
    </>
  );
}
