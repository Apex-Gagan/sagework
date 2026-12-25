import { useEffect, useRef, useState, type ReactNode } from 'react';
import { prefersReducedMotion } from '../../lib/motion';
import { useInView } from '../../lib/useInView';

export interface Shot {
  /** The plant fully grown. */
  still: string;
  /** The same plant growing, ending on the still. */
  film: string;
}

interface GrowthFilmProps {
  wide: Shot;
  /** Phones, where the picture has its own shape there. */
  tall?: Shot;
  /** What the picture shows, or empty where the words beside it already say so. */
  alt: string;
  className: string;
  /** Share of the picture that has to be on screen before it grows. */
  enough?: number;
  children?: ReactNode;
}

const PHONE = '(max-width: 760px)';

/** How long to wait for the film before showing the plant fully grown instead. */
const PATIENCE = 4000;

/**
 * A plant that grows once, when it is first seen, then rests on a sharper still. The still alone
 * shows under reduced motion, and wherever the film cannot play. Both are on white, which
 * `.growth` lets the section's background through.
 */
export function GrowthFilm({
  wide,
  tall,
  alt,
  className,
  enough = 0.4,
  children,
}: GrowthFilmProps) {
  const [frameRef, near] = useInView<HTMLDivElement>(0, '60% 0px');
  const [stillRef, seen] = useInView<HTMLImageElement>(enough);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [grown, setGrown] = useState(prefersReducedMotion);
  const finish = () => setGrown(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!near || !seen || !video) return;
    video.play().catch(finish);
    const timer = setTimeout(() => video.currentTime === 0 && finish(), PATIENCE);
    return () => clearTimeout(timer);
  }, [near, seen]);

  return (
    <div className={`growth ${className}${grown ? ' grown' : ''}`} ref={frameRef}>
      {near && !prefersReducedMotion && (
        <video
          ref={videoRef}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          onEnded={finish}
        >
          {tall && <source src={tall.film} type="video/mp4" media={PHONE} />}
          <source src={wide.film} type="video/mp4" onError={finish} />
        </video>
      )}
      <picture>
        {tall && <source srcSet={tall.still} media={PHONE} />}
        <img ref={stillRef} src={wide.still} alt={alt} loading="lazy" decoding="async" />
      </picture>
      {children}
    </div>
  );
}
