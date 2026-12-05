import { useRef } from 'react';
import { LoopVideo } from '../../components/shared/LoopVideo';
import { INSTAGRAM_PROFILE, REELS, reelUrl, type Reel } from '../../data/reels';
import { imageUrl } from '../../lib/imageUrl';
import { scrollBehavior } from '../../lib/motion';

/**
 * A reel with its video file on R2 plays by itself, muted, while on screen. Until the file is
 * there, Instagram's own player stands in, which plays when tapped.
 */
function ReelCard({ code, title, file }: Reel) {
  if (file) {
    return (
      <figure className="edit-reel" aria-label={title}>
        <LoopVideo src={imageUrl(file)} sound />
        <a className="edit-reel-link" href={reelUrl(code)} target="_blank" rel="noopener">
          Instagram ↗
        </a>
      </figure>
    );
  }
  return (
    <div className="edit-reel edit-embed">
      <iframe
        src={`${reelUrl(code)}embed/`}
        title={`Instagram reel: ${title}`}
        loading="lazy"
        scrolling="no"
        allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
        allowFullScreen
      />
    </div>
  );
}

/** The Sagework Edit: a curated strip of reels from Dr Shruti Pai's Instagram. */
export function SageworkEdit() {
  const stripRef = useRef<HTMLDivElement>(null);
  const scroll = (direction: 1 | -1) =>
    stripRef.current?.scrollBy({
      left: direction * stripRef.current.clientWidth * 0.6,
      behavior: scrollBehavior,
    });

  return (
    <div className="sec s edit">
      <div className="wrap fgal-head">
        <div>
          <p className="label">The Sagework Edit</p>
          <h2 className="d2">Short films from Sagework and DrGutsy.</h2>
        </div>
        <div className="row">
          <button className="fgal-btn" aria-label="Previous reels" onClick={() => scroll(-1)}>
            ←
          </button>
          <button className="fgal-btn" aria-label="Next reels" onClick={() => scroll(1)}>
            →
          </button>
        </div>
      </div>
      <div
        className="fgal-strip edit-strip"
        ref={stripRef}
        tabIndex={0}
        role="region"
        aria-label="Reels"
      >
        {REELS.map((reel) => (
          <ReelCard key={reel.code} {...reel} />
        ))}
      </div>
      <div className="wrap" style={{ marginTop: '28px' }}>
        <a className="ul" href={INSTAGRAM_PROFILE} target="_blank" rel="noopener">
          More on Instagram, @drshrutipai <span className="arr">↗</span>
        </a>
      </div>
    </div>
  );
}
