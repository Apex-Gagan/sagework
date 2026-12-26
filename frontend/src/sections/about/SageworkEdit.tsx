import { useState } from 'react';
import { Link } from '../../components/navigation/Link';
import { ReelPlayer } from '../../components/reels/ReelPlayer';
import { ReelStrip } from '../../components/reels/ReelStrip';
import { CONTENT, type Reel } from '../../data/content';
import {
  DRGUTSY_INSTAGRAM_HANDLE,
  DRGUTSY_INSTAGRAM_PROFILE,
  INSTAGRAM_HANDLE,
  INSTAGRAM_PROFILE,
} from '../../data/reels';

const LINK = `text-forest underline decoration-lime/55 decoration-[.05em] underline-offset-[.12em]
  transition-[text-decoration-color,color] focus-visible:text-ink focus-visible:decoration-lime
  hover:text-ink hover:decoration-lime`;

/** The Sagework Edit: reels from Dr Shruti Pai's Instagram in a slowly sliding row. */
export function SageworkEdit() {
  const [open, setOpen] = useState<Reel | null>(null);

  return (
    <section className="relative overflow-hidden bg-white pt-[clamp(72px,8vw,120px)] pb-[clamp(56px,6vw,96px)] [&+*]:pt-[clamp(24px,3vw,48px)]" aria-labelledby="edit-title">
      <div className="wrap relative z-2 text-center">
        {/* Two lines: a smaller lead-in, then the two Instagram links set larger. Each stays whole:
            below its cap it shrinks with the width ("Dr Shruti Pai and DrGutsy." is 11.07em wide,
            sized for 11.6em). Only the narrowest phones may wrap. */}
        <h2
          className="font-display text-[1.5em] leading-none font-semibold tracking-[-.045em]"
          id="edit-title"
        >
          <span className="block text-[clamp(1rem,calc((100vw-64px)/16.8),2.5rem)] leading-[1.1] tracking-[-.035em] whitespace-nowrap max-[331px]:text-balance max-[331px]:whitespace-normal">Join our Community, </span>
          <span className="mt-[.1em] block text-[clamp(1.45rem,calc((100vw-64px)/11.6),3.6rem)] whitespace-nowrap max-[331px]:text-balance max-[331px]:whitespace-normal">
            <a
              className={LINK}
              href={INSTAGRAM_PROFILE}
              target="_blank"
              rel="noopener"
              aria-label={`Dr Shruti Pai on Instagram, ${INSTAGRAM_HANDLE}`}
            >
              Dr Shruti Pai
            </a>{' '}
            and{' '}
            <a
              className={LINK}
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
        <p className="mx-auto mt-4.5 mb-0 text-[1.05rem] text-balance text-ink-2">
          Explore Dr Shruti Pai’s public education and{' '}
          <Link to="knowledge" section="research" className={LINK}>
            research perspectives
          </Link>
          .
        </p>
      </div>
      <ReelStrip reels={CONTENT.reels} onOpen={setOpen} paused={open !== null} />
      <ReelPlayer reel={open} onClose={() => setOpen(null)} />
    </section>
  );
}
