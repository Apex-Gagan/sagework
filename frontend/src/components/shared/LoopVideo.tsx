import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { prefersReducedMotion } from '../../lib/motion';

interface LoopVideoProps {
  src: string;
  /** Lighter file for small screens. */
  mobileSrc?: string;
  /** Still shown until the video plays. Without one, the video's first frame stands in. */
  poster?: string;
  className?: string;
  style?: CSSProperties;
  /** For heroes: load and play straight away, without waiting to be seen, and without the fade. */
  priority?: boolean;
  /** The file has a soundtrack: offer a button for it. It starts silent unless `soundOn`. */
  sound?: boolean;
  /**
   * With `sound`: play with sound whenever it is on screen, until the visitor turns it off. Browsers
   * only allow that once the visitor has interacted with the page; until then it plays silent, its
   * switch already reads "Sound on", and the sound comes in at their first click or key press.
   */
  soundOn?: boolean;
  /** Start again from here, in seconds, leaving out the end of the film. */
  until?: number;
}

/** Share of the video that must be on screen for its sound to carry on. */
const AUDIBLE_RATIO = 0.35;

/** Silences whichever video is currently audible, so only one ever is. */
let silenceCurrent: (() => void) | null = null;

/** Whether the browser will let a video play with sound: the visitor has interacted with the page. */
const soundAllowed = () => navigator.userActivation?.hasBeenActive ?? true;

/**
 * Decorative looping video, silent unless the visitor turns its sound on. Nothing is downloaded
 * until it is first on screen (a priority video starts at once), and it only plays while visible.
 * Under reduced motion it stays on the poster until played by hand.
 */
export function LoopVideo({
  src,
  mobileSrc,
  poster,
  className,
  style,
  priority = false,
  sound = false,
  soundOn = false,
  until,
}: LoopVideoProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  // A priority video is taken to be on screen from the start; the observer corrects that if not.
  const [inView, setInView] = useState(priority);
  const [paused, setPaused] = useState(prefersReducedMotion);
  const [loaded, setLoaded] = useState(priority);
  const [showing, setShowing] = useState(priority);
  const [audible, setAudible] = useState(false);
  /** Sound-on video waiting for the visitor's first interaction before its sound can play. */
  const [awaitingGesture, setAwaitingGesture] = useState(false);
  /** Enough of the video is on screen for its sound to carry on. */
  const visibleRef = useRef(false);
  const [visible, setVisible] = useState(false);
  /** The visitor turned the sound off; a sound-on video then stays silent. */
  const mutedByVisitorRef = useRef(false);
  const [mutedByVisitor, setMutedByVisitor] = useState(false);

  const silence = useCallback(() => {
    setAudible(false);
    if (silenceCurrent === silence) silenceCurrent = null;
  }, []);

  const claimSound = useCallback(() => {
    if (silenceCurrent !== silence) silenceCurrent?.();
    silenceCurrent = silence;
    setAudible(true);
  }, [silence]);

  /**
   * The switch reads "Sound on" while the sound plays or waits for the first gesture, and on a
   * sound-on video the visitor has not silenced, until it is far enough on screen to take the sound.
   */
  const soundOnShown = audible || awaitingGesture || (soundOn && !mutedByVisitor && !visible);

  const toggleSound = () => {
    setAwaitingGesture(false);
    mutedByVisitorRef.current = soundOnShown;
    setMutedByVisitor(soundOnShown);
    if (soundOnShown) {
      silence();
      return;
    }
    claimSound();
    setPaused(false);
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        visibleRef.current = entry.intersectionRatio >= AUDIBLE_RATIO;
        setVisible(visibleRef.current);
        // Scrolling or navigating away turns the sound off. It stays off on return, except on a
        // sound-on video the visitor has not silenced.
        if (!visibleRef.current) silence();
        else if (soundOn && !mutedByVisitorRef.current) {
          if (soundAllowed()) claimSound();
          else setAwaitingGesture(true);
        }
      },
      { threshold: [0, AUDIBLE_RATIO] },
    );
    observer.observe(rootRef.current!);
    return () => {
      observer.disconnect();
      silence();
    };
  }, [silence, claimSound, soundOn]);

  useEffect(() => {
    if (!awaitingGesture) return;
    const onGesture = (event: Event) => {
      // Presses on this video's own buttons are theirs to handle.
      if (rootRef.current?.contains(event.target as Node)) return;
      if (!soundAllowed()) return;
      setAwaitingGesture(false);
      if (visibleRef.current && !mutedByVisitorRef.current) claimSound();
    };
    const events = ['click', 'keydown'] as const;
    events.forEach((type) => window.addEventListener(type, onGesture, true));
    return () => events.forEach((type) => window.removeEventListener(type, onGesture, true));
  }, [awaitingGesture, claimSound]);

  const playing = inView && !paused;
  // With no poster, load the file once on screen even while paused, so its first frame shows.
  const wanted = playing || (inView && !poster);
  useEffect(() => {
    if (wanted) setLoaded(true);
  }, [wanted]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!playing) {
      video.pause();
      return;
    }
    video.play().catch((error: unknown) => {
      // Starting with sound was refused: play silent and bring the sound in at the next gesture.
      if (error instanceof DOMException && error.name === 'NotAllowedError' && !video.muted) {
        video.muted = true;
        silence();
        setAwaitingGesture(true);
        video.play().catch(() => {});
      }
      // Otherwise autoplay was refused outright (e.g. battery saver) and the poster stays up.
    });
  }, [playing, loaded, silence]);

  return (
    <div className={className ? `lvid ${className}` : 'lvid'} ref={rootRef} style={style}>
      {poster && (
        <img
          src={poster}
          alt=""
          decoding="async"
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
        />
      )}
      {loaded && (
        <video
          ref={videoRef}
          className={showing ? 'on' : undefined}
          muted={!audible}
          loop
          playsInline
          preload={priority || poster ? 'auto' : 'metadata'}
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => setShowing(true)}
          onTimeUpdate={
            until === undefined
              ? undefined
              : ({ currentTarget }) => {
                  if (currentTarget.currentTime >= until) currentTarget.currentTime = 0;
                }
          }
          onLoadedData={() => {
            if (!poster) setShowing(true);
          }}
        >
          {mobileSrc && <source src={mobileSrc} type="video/mp4" media="(max-width: 800px)" />}
          <source src={src} type="video/mp4" />
        </video>
      )}
      {sound && (
        <button
          className={soundOnShown ? 'lvid-sound on' : 'lvid-sound'}
          aria-pressed={soundOnShown}
          onClick={toggleSound}
        >
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 9v6h4l5 4V5L8 9H4z" />
            {soundOnShown ? (
              <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
            ) : (
              <path d="M17 9.5l5 5M22 9.5l-5 5" />
            )}
          </svg>
          {soundOnShown ? 'Sound on' : 'Sound off'}
        </button>
      )}
      <button
        className="lvid-toggle glass"
        aria-label={paused ? 'Play background video' : 'Pause background video'}
        onClick={() => setPaused((value) => !value)}
      >
        <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
          {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" />}
        </svg>
      </button>
    </div>
  );
}
