import { useState } from 'react';
import { ReelPlayer } from '../../components/reels/ReelPlayer';
import { ReelStrip } from '../../components/reels/ReelStrip';
import {
  DRGUTSY_INSTAGRAM_HANDLE,
  DRGUTSY_INSTAGRAM_PROFILE,
  INSTAGRAM_HANDLE,
  INSTAGRAM_PROFILE,
  REELS,
  type Reel,
} from '../../data/reels';

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** The Sagework Edit: reels from Dr Shruti Pai's Instagram in a slowly sliding row. */
export function SageworkEdit() {
  const [open, setOpen] = useState<Reel | null>(null);

  return (
    <section className="edit" aria-labelledby="edit-title">
      <div className="wrap edit-head">
        <h2 className="edit-title" id="edit-title">
          <span className="edit-lead">Engage with our community, </span>
          <span className="edit-names">
            <a
              className="edit-link"
              href={INSTAGRAM_PROFILE}
              target="_blank"
              rel="noopener"
              aria-label={`Sagework on Instagram, ${INSTAGRAM_HANDLE}`}
            >
              Sagework
            </a>{' '}
            and{' '}
            <a
              className="edit-link"
              href={DRGUTSY_INSTAGRAM_PROFILE}
              target="_blank"
              rel="noopener"
              aria-label={`DrGutsy on Instagram, ${DRGUTSY_INSTAGRAM_HANDLE}`}
            >
              DrGutsy
            </a>
            .
          </span>
        </h2>
      </div>
      <ReelStrip reels={REELS} onOpen={setOpen} paused={open !== null}>
        <a className="btn btn-dark edit-cta" href={INSTAGRAM_PROFILE} target="_blank" rel="noopener">
          Follow {INSTAGRAM_HANDLE} <InstagramIcon />
        </a>
      </ReelStrip>
      <ReelPlayer reel={open} onClose={() => setOpen(null)} />
    </section>
  );
}
