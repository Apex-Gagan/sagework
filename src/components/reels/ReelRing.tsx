import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { reelEmbedUrl, reelLength, type Reel } from '../../data/reels';
import { imageUrl } from '../../lib/imageUrl';
import { prefersReducedMotion } from '../../lib/motion';

/** Cards per second while the arc turns on its own. */
const SPEED = 0.2;
/** Pause after the visitor drags, swipes or picks a card before the arc turns again. */
const RESUME_MS = 2200;
/** Movement that turns a press into a drag. */
const DRAG_PX = 6;
/** The front card's size on screen, relative to its layout size. */
const FRONT_SCALE = 0.62;

interface Geometry {
  /** Card width before perspective. */
  cardWidth: number;
  /** Radius of the circle the cards stand on. The viewer is at its centre, so the arc curves in. */
  radius: number;
  perspective: number;
  /** Angle between neighbouring cards, in radians. */
  step: number;
}

/** Sizes for a stage of the given width: five cards across a desktop, one and a bit on a phone. */
function geometry(width: number): Geometry {
  const front = Math.min(210, Math.max(150, width * 0.13));
  const cardWidth = front / FRONT_SCALE;
  const radius = cardWidth * 3.5;
  return { cardWidth, radius, perspective: radius * FRONT_SCALE, step: (cardWidth * 1.1) / radius };
}

/** How far card `index` is from the front, in cards, between -count/2 and count/2. */
function offset(index: number, position: number, count: number) {
  const ahead = (((index - position) % count) + count) % count;
  return ahead > count / 2 ? ahead - count : ahead;
}

const pad = (value: number) => String(value).padStart(2, '0');

/** The picture on a card: the reel's own video, its cover, or Instagram's player cropped to it. */
function CardMedia({ reel, playing }: { reel: Reel; playing: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playing && !prefersReducedMotion) video.play().catch(() => {});
    else video.pause();
  }, [playing]);

  if (reel.file) {
    return (
      <video
        ref={videoRef}
        className="ring-media"
        src={imageUrl(reel.file)}
        poster={reel.poster && imageUrl(reel.poster)}
        muted
        loop
        playsInline
        preload="metadata"
      />
    );
  }
  if (reel.poster) {
    return <img className="ring-media" src={imageUrl(reel.poster)} alt="" decoding="async" />;
  }
  return (
    <iframe
      className="ring-embed"
      src={reelEmbedUrl(reel.code)}
      title={`Instagram reel: ${reel.title}`}
      loading="lazy"
      scrolling="no"
    />
  );
}

interface ReelRingProps {
  reels: Reel[];
  onOpen: (reel: Reel) => void;
  /** Hold the arc still, e.g. while a reel is open. */
  paused?: boolean;
  /** Shown under the arc, above the counter. */
  children?: ReactNode;
}

/**
 * Reels standing on a curved arc that turns slowly by itself. Visitors drag or swipe it (or scroll
 * sideways), and tap a card to watch. It holds still on hover, on keyboard focus and while a reel
 * is open, and does not turn by itself under reduced motion.
 */
export function ReelRing({ reels, onOpen, paused = false, children }: ReelRingProps) {
  const count = reels.length;
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const geo = useRef<Geometry>(geometry(1200));
  /** Position of the arc, in cards; the card at a whole number is at the front. */
  const position = useRef(0);
  /** Cards per second left over from a fling. */
  const velocity = useRef(0);
  /** Position the arc is easing to, after a card is picked. */
  const target = useRef<number | null>(null);
  const holdUntil = useRef(0);
  const hovering = useRef(false);
  const keyboardFocus = useRef(false);
  const pausedRef = useRef(paused);
  const frontRef = useRef(0);
  const drag = useRef<{ id: number; x: number; from: number; lastX: number; lastT: number; moved: boolean } | null>(null);
  /** A drag just ended: the click that may follow is not a tap. */
  const dragged = useRef(false);
  const [front, setFront] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [inView, setInView] = useState(false);

  const hold = () => {
    holdUntil.current = performance.now() + RESUME_MS;
  };

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) hold();
  }, [paused]);

  const layout = useCallback(() => {
    const { radius, perspective, step } = geo.current;
    cardRefs.current.forEach((card, index) => {
      if (!card) return;
      const angle = -offset(index, position.current, count) * step;
      card.style.transform = `translateZ(${perspective}px) rotateY(${angle}rad) translateZ(${-radius}px)`;
    });
    const nearest = ((Math.round(position.current) % count) + count) % count;
    if (nearest !== frontRef.current) {
      frontRef.current = nearest;
      setFront(nearest);
    }
  }, [count]);

  // Size everything to the stage, and keep it sized.
  useEffect(() => {
    const stage = stageRef.current!;
    const resize = () => {
      geo.current = geometry(stage.clientWidth);
      const { cardWidth, perspective } = geo.current;
      stage.style.setProperty('--ring-cw', `${cardWidth}px`);
      stage.style.setProperty('--ring-p', `${perspective}px`);
      stage.style.setProperty('--ring-h', `${((cardWidth * 16) / 9) * FRONT_SCALE * 1.2}px`);
      layout();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [layout]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(stageRef.current!);
    return () => observer.disconnect();
  }, []);

  // The arc moves only while on screen.
  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!drag.current) {
        if (target.current !== null) {
          const gap = target.current - position.current;
          position.current += gap * (1 - Math.exp(-dt * 9));
          if (Math.abs(gap) < 0.002) {
            position.current = target.current;
            target.current = null;
          }
        } else if (Math.abs(velocity.current) > 0.02) {
          position.current += velocity.current * dt;
          velocity.current *= Math.exp(-dt * 3.5);
        } else if (
          !prefersReducedMotion &&
          !pausedRef.current &&
          !hovering.current &&
          !keyboardFocus.current &&
          now > holdUntil.current
        ) {
          position.current += SPEED * dt;
        }
      }
      layout();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, layout]);

  // Sideways scrolling (trackpads, tilting wheels) turns the arc; vertical scrolling is left alone.
  useEffect(() => {
    const stage = stageRef.current!;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      target.current = null;
      velocity.current = 0;
      position.current += event.deltaX / (geo.current.perspective * geo.current.step);
      hold();
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, []);

  const wrap = (value: number) => ((value % count) + count) % count;

  /** Turn the arc so that card `index` comes to the front by the shortest way. */
  const bringToFront = (index: number) => {
    velocity.current = 0;
    hold();
    if (target.current !== null && wrap(target.current) === index) return;
    target.current = position.current + offset(index, position.current, count);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    dragged.current = false;
    velocity.current = 0;
    target.current = null;
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      from: position.current,
      lastX: event.clientX,
      lastT: event.timeStamp,
      moved: false,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    const dx = event.clientX - current.x;
    if (!current.moved) {
      if (Math.abs(dx) < DRAG_PX) return;
      current.moved = true;
      target.current = null;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    }
    const perCard = geo.current.perspective * geo.current.step;
    position.current = current.from - dx / perCard;
    const dt = Math.max(8, event.timeStamp - current.lastT) / 1000;
    const instant = -(event.clientX - current.lastX) / perCard / dt;
    velocity.current = velocity.current * 0.3 + instant * 0.7;
    current.lastX = event.clientX;
    current.lastT = event.timeStamp;
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    drag.current = null;
    if (!current.moved) {
      velocity.current = 0;
      return;
    }
    dragged.current = true;
    setDragging(false);
    // A fling carries on and slows down; letting go after holding still does not.
    const flung = event.type === 'pointerup' && event.timeStamp - current.lastT < 90;
    velocity.current = flung && !prefersReducedMotion ? Math.max(-5, Math.min(5, velocity.current)) : 0;
    hold();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    // Step from where the arc is heading, so quick presses add up.
    const to = (target.current ?? Math.round(position.current)) + (event.key === 'ArrowRight' ? 1 : -1);
    velocity.current = 0;
    target.current = to;
    hold();
    cardRefs.current[wrap(to)]?.querySelector('button')?.focus({ preventScroll: true });
  };

  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    keyboardFocus.current = event.target.matches(':focus-visible');
  };
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) keyboardFocus.current = false;
  };

  return (
    <div className="ring-wrap">
      <div
        ref={stageRef}
        className={dragging ? 'ring dragging' : 'ring'}
        role="region"
        aria-roledescription="carousel"
        aria-label="Reels. Use the left and right arrow keys to move between them."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') hovering.current = true;
        }}
        onPointerLeave={() => {
          hovering.current = false;
        }}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
        onBlur={onBlur}
      >
        {reels.map((reel, index) => (
          <div
            key={reel.code}
            className="ring-card"
            ref={(element) => {
              cardRefs.current[index] = element;
            }}
          >
            <div className="ring-media-wrap" inert>
              <CardMedia reel={reel} playing={inView && !paused && index === front} />
            </div>
            <span className="ring-shade" aria-hidden="true" />
            <span className="ring-tag" aria-hidden="true">
              {reel.tag}
            </span>
            <span className="ring-len" aria-hidden="true">
              {reelLength(reel.seconds)}
            </span>
            <span className="ring-play" aria-hidden="true" />
            <span className="ring-title" aria-hidden="true">
              {reel.title}
            </span>
            <button
              type="button"
              className="ring-hit"
              aria-label={`Watch ${reel.title} (${reel.tag}, ${reelLength(reel.seconds)})`}
              onFocus={(event) => {
                if (event.currentTarget.matches(':focus-visible')) bringToFront(index);
              }}
              onClick={() => {
                if (dragged.current) {
                  dragged.current = false;
                  return;
                }
                bringToFront(index);
                onOpen(reel);
              }}
            />
          </div>
        ))}
      </div>
      <div className="ring-foot">
        {children}
        <p className="ring-count">
          Reel {pad(front + 1)} / {pad(count)}
        </p>
      </div>
    </div>
  );
}
