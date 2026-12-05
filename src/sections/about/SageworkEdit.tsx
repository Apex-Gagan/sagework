import { useState } from 'react';
import { ReelPlayer } from '../../components/reels/ReelPlayer';
import { ReelStrip } from '../../components/reels/ReelStrip';
import { INSTAGRAM_HANDLE, INSTAGRAM_PROFILE, REELS, type Reel } from '../../data/reels';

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
        <p className="edit-eyebrow">The Sagework Edit</p>
        <h2 className="edit-title" id="edit-title">
          Short films from Sagework and <span className="edit-accent">DrGutsy.</span>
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
