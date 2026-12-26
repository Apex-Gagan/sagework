import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import type { Reel } from '../../data/content';
import { reelEmbedUrl, reelLength } from '../../data/reels';
import { imageUrl } from '../../lib/imageUrl';
import { prefersReducedMotion } from '../../lib/motion';

/** Cards per second while the row moves on its own. */
const SPEED = 0.2;
/** Pause after the visitor drags, swipes or picks a card before the row moves again. */
const RESUME_MS = 2200;
/** Movement that turns a press into a drag. */
const DRAG_PX = 6;
/** A card's size on screen, relative to its layout size. Card text and icons are sized for this. */
const CARD_SCALE = 0.62;

interface Geometry {
  /** Card width on screen. */
  width: number;
  /** Distance from one card to the next on screen: a card and a gap. */
  step: number;
  /** Cards in the row: the reels, repeated until they are wider than the stage. */
  slots: number;
}

/** Sizes for a stage of the given width: five and a half cards across a desktop, one and a bit on a phone. */
function geometry(stageWidth: number, count: number): Geometry {
  const width = Math.min(240, Math.max(160, stageWidth * 0.16));
  const step = width + Math.min(24, Math.max(14, stageWidth * 0.016));
  // Enough copies that a card leaves one side and comes back on the other while off screen.
  const copies = Math.max(1, Math.ceil((stageWidth + step + 1) / (count * step)));
  return { width, step, slots: count * copies };
}

/** How far slot `index` is from the centre, in cards, between -slots/2 and slots/2. */
function offset(index: number, position: number, slots: number) {
  const ahead = (((index - position) % slots) + slots) % slots;
  return ahead > slots / 2 ? ahead - slots : ahead;
}

const wrap = (value: number, slots: number) => ((Math.round(value) % slots) + slots) % slots;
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
        className="reel-media"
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
    return <img className="reel-media" src={imageUrl(reel.poster)} alt="" decoding="async" />;
  }
  return (
    <iframe
      className="reel-embed"
      src={reelEmbedUrl(reel.code)}
      title={`Instagram reel: ${reel.title}`}
      loading="lazy"
      scrolling="no"
    />
  );
}

interface ReelStripProps {
  reels: Reel[];
  onOpen: (reel: Reel) => void;
  /** Hold the row still, e.g. while a reel is open. */
  paused?: boolean;
  /** Shown under the row, above the counter. */
  children?: ReactNode;
}

/**
 * Reels in a straight row that loops and slides slowly by itself. Visitors drag or swipe it (or
 * scroll sideways), and tap a card to watch. It holds still on hover, on keyboard focus and while
 * a reel is open, and does not move by itself under reduced motion.
 */
export function ReelStrip({ reels, onOpen, paused = false, children }: ReelStripProps) {
  const count = reels.length;
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const geo = useRef<Geometry>(geometry(1200, count));
  /** Position of the row, in cards; the card at a whole number is in the centre. */
  const position = useRef(0);
  /** Cards per second left over from a fling. */
  const velocity = useRef(0);
  /** Position the row is easing to, after a card is picked. */
  const target = useRef<number | null>(null);
  const holdUntil = useRef(0);
  const hovering = useRef(false);
  const keyboardFocus = useRef(false);
  const pausedRef = useRef(paused);
  const frontRef = useRef(0);
  const drag = useRef<{ id: number; x: number; from: number; lastX: number; lastT: number; moved: boolean } | null>(null);
  /** A drag just ended: the click that may follow is not a tap. */
  const dragged = useRef(false);
  /** The slot in the centre. */
  const [front, setFront] = useState(0);
  const [slots, setSlots] = useState(count);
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
    const { width, step, slots: total } = geo.current;
    const scale = `scale(${CARD_SCALE})`;
    for (let index = 0; index < total; index++) {
      const card = cardRefs.current[index];
      if (card) card.style.transform = `translate3d(${offset(index, position.current, total) * step - width / 2}px,0,0) ${scale}`;
    }
    const nearest = wrap(position.current, total);
    if (nearest !== frontRef.current) {
      frontRef.current = nearest;
      setFront(nearest);
    }
  }, []);

  // Size everything to the stage, and keep it sized.
  useLayoutEffect(() => {
    const stage = stageRef.current!;
    const resize = () => {
      geo.current = geometry(stage.clientWidth, count);
      const { width } = geo.current;
      stage.style.setProperty('--reel-cw', `${width / CARD_SCALE}px`);
      stage.style.setProperty('--reel-h', `${(width * 16) / 9}px`);
      setSlots(geo.current.slots);
      layout();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [count, layout]);

  // Place cards that a resize just added.
  useLayoutEffect(layout, [slots, layout]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(stageRef.current!);
    return () => observer.disconnect();
  }, []);

  // The row moves only while on screen.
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

  // Sideways scrolling (trackpads, tilting wheels) moves the row; vertical scrolling is left alone.
  useEffect(() => {
    const stage = stageRef.current!;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      target.current = null;
      velocity.current = 0;
      position.current += event.deltaX / geo.current.step;
      hold();
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, []);

  /** Slide the row so that `slot` comes to the centre by the shortest way. */
  const bringToCentre = (slot: number) => {
    velocity.current = 0;
    hold();
    target.current = position.current + offset(slot, position.current, geo.current.slots);
  };

  /**
   * Bring reel `index` to the centre by the shortest way, as the reel's first card: the one that
   * takes keyboard focus. The copies look the same, so moving the row by whole sets of reels to
   * swap a copy for the first card cannot be seen.
   */
  const bringReelToCentre = (index: number) => {
    const total = geo.current.slots;
    velocity.current = 0;
    hold();
    let slot: number;
    if (target.current !== null && wrap(target.current, total) % count === index) {
      slot = wrap(target.current, total);
    } else {
      slot = index;
      for (let copy = index + count; copy < total; copy += count) {
        if (Math.abs(offset(copy, position.current, total)) < Math.abs(offset(slot, position.current, total))) {
          slot = copy;
        }
      }
      target.current = position.current + offset(slot, position.current, total);
    }
    position.current -= slot - index;
    target.current -= slot - index;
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
    const perCard = geo.current.step;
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
    // Step from where the row is heading, so quick presses add up.
    const to = (target.current ?? Math.round(position.current)) + (event.key === 'ArrowRight' ? 1 : -1);
    const index = wrap(to, geo.current.slots) % count;
    target.current = to;
    bringReelToCentre(index);
    // Focus goes to the reel's first card, the one screen readers and Tab know about.
    cardRefs.current[index]?.querySelector('button')?.focus({ preventScroll: true });
  };

  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    keyboardFocus.current = event.target.matches(':focus-visible');
  };
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) keyboardFocus.current = false;
  };

  return (
    <div className="relative mt-[clamp(28px,3.6vw,52px)]">
      <div
        ref={stageRef}
        className={dragging ? 'reels-track dragging' : 'reels-track'}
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
        {Array.from({ length: slots }, (_, slot) => {
          const index = slot % count;
          const reel = reels[index];
          // Copies fill the loop on wide screens; only the first card of each reel is announced.
          const copy = slot >= count;
          return (
            <div
              key={`${reel.code}-${Math.floor(slot / count)}`}
              className="reel-card"
              aria-hidden={copy || undefined}
              ref={(element) => {
                cardRefs.current[slot] = element;
              }}
            >
              <div className="reel-media-wrap" inert>
                <CardMedia reel={reel} playing={inView && !paused && slot === front} />
              </div>
              <span className="reel-shade" aria-hidden="true" />
              <span className="reel-tag" aria-hidden="true">
                {reel.tag}
              </span>
              <span className="reel-len" aria-hidden="true">
                {reelLength(reel.seconds)}
              </span>
              <span className="reel-play" aria-hidden="true" />
              <span className="reel-title" aria-hidden="true">
                {reel.title}
              </span>
              <button
                type="button"
                className="reel-hit"
                tabIndex={copy ? -1 : undefined}
                aria-label={`Watch ${reel.title} (${reel.tag}, ${reelLength(reel.seconds)})`}
                onFocus={(event) => {
                  if (event.currentTarget.matches(':focus-visible')) bringReelToCentre(index);
                }}
                onClick={() => {
                  if (dragged.current) {
                    dragged.current = false;
                    return;
                  }
                  bringToCentre(slot);
                  onOpen(reel);
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="relative z-2 mt-[clamp(40px,4vw,56px)] flex flex-col items-center gap-4">
        {children}
        <p className="m-0 text-[.72rem] font-medium tracking-[.2em] text-muted uppercase tabular-nums">
          Reel {pad((front % count) + 1)} / {pad(count)}
        </p>
      </div>
    </div>
  );
}
