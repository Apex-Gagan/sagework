import { useEffect, useRef } from 'react';
import type { Reel } from '../../data/content';
import { reelEmbedUrl, reelUrl } from '../../data/reels';
import { imageUrl } from '../../lib/imageUrl';
import { cx } from '../../lib/classes';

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
      className="max-h-none max-w-none overflow-visible bg-transparent text-white backdrop:bg-[rgba(8,10,6,.84)] backdrop:backdrop-blur-[6px]"
      aria-label={reel ? `Reel: ${reel.title}` : undefined}
      onClose={onClose}
      onClick={(event) => {
        // A click on the dimmed backdrop lands on the dialog itself.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      {reel && (
        <div className={cx(
            'w-(--w)',
            reel.file
              ? '[--w:min(420px,92vw,calc((100dvh-120px)*9/16))]'
              : '[--w:min(400px,92vw,calc((100dvh-330px)/1.25))]',
          )}
        >
          <div 
            className={cx(
              'overflow-hidden rounded-[18px]',
              reel.file ? 'aspect-9/16 bg-[#000]' : 'h-[calc(var(--w)*1.25+208px)] bg-white',
            )}
          >
            {reel.file ? (
              <video
                className="size-full"
                src={imageUrl(reel.file)}
                controls
                autoPlay
                playsInline
              />
            ) : (
              <iframe
                className="size-full"
                src={reelEmbedUrl(reel.code)}
                title={`Instagram reel: ${reel.title}`}
                scrolling="no"
                allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
                allowFullScreen
              />
            )}
          </div>
          <div className="mt-3.5 flex items-center justify-between gap-4">
            <a className="ul" href={reelUrl(reel.code)} target="_blank" rel="noopener">
              Open on Instagram <span className="arr">↗</span>
            </a>
            <button
              type="button"
              className="grid size-11 place-items-center rounded-full bg-white/14 text-[1.5rem] leading-none transition-[background,color] hover:bg-lime hover:text-ink"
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
