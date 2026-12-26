import { useState } from 'react';
import { Link } from '../../components/navigation/Link';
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

/** The Sagework Edit: reels from Dr Shruti Pai's Instagram in a slowly sliding row. */
export function SageworkEdit() {
  const [open, setOpen] = useState<Reel | null>(null);

  return (
    <section className="edit" aria-labelledby="edit-title">
      <div className="wrap edit-head">
        <h2 className="edit-title" id="edit-title">
          <span className="edit-lead">Join our Community, </span>
          <span className="edit-names">
            <a
              className="edit-link"
              href={INSTAGRAM_PROFILE}
              target="_blank"
              rel="noopener"
              aria-label={`Dr Shruti Pai on Instagram, ${INSTAGRAM_HANDLE}`}
            >
              Dr Shruti Pai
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
        <p className="edit-note">
          Explore Dr Shruti Pai’s public education and{' '}
          <Link to="knowledge" section="research" className="edit-link">
            research perspectives
          </Link>
          .
        </p>
      </div>
      <ReelStrip reels={REELS} onOpen={setOpen} paused={open !== null} />
      <ReelPlayer reel={open} onClose={() => setOpen(null)} />
    </section>
  );
}
