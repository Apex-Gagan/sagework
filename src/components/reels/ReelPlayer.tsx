import { useEffect, useRef } from 'react';
import { reelEmbedUrl, reelUrl, type Reel } from '../../data/reels';
import { imageUrl } from '../../lib/imageUrl';

interface ReelPlayerProps {
  /** The reel to show; null keeps the player closed. */
  reel: Reel | null;
  onClose: () => void;
}

/**
 * A reel in a pop-up player: its own video with sound when it has a file, otherwise Instagram's
 * player. Escape, the close button or a click outside closes it; closing stops playback.
 */
export function ReelPlayer({ reel, onClose }: ReelPlayerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current!;
    if (reel && !dialog.open) dialog.showModal();
    else if (!reel && dialog.open) dialog.close();
  }, [reel]);

  return (
    <dialog
      ref={dialogRef}
      className="reel-player"
      aria-label={reel ? `Reel: ${reel.title}` : undefined}
      onClose={onClose}
      onClick={(event) => {
        // A click on the dimmed backdrop lands on the dialog itself.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      {reel && (
        <div className={reel.file ? 'reel-player-box has-video' : 'reel-player-box'}>
          <div className="reel-player-frame">
            {reel.file ? (
              <video src={imageUrl(reel.file)} controls autoPlay playsInline />
            ) : (
              <iframe
                src={reelEmbedUrl(reel.code)}
                title={`Instagram reel: ${reel.title}`}
                scrolling="no"
                allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
                allowFullScreen
              />
            )}
          </div>
          <div className="reel-player-bar">
            <a className="ul" href={reelUrl(reel.code)} target="_blank" rel="noopener">
              Open on Instagram <span className="arr">↗</span>
            </a>
            <button
              type="button"
              className="reel-player-close"
              aria-label="Close"
              onClick={() => dialogRef.current?.close()}
            >
              ×
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
