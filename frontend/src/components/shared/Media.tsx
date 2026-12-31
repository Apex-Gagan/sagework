import { MEDIA, type MediaId, type MediaSlot } from '../../data/media';
import { LoopVideo } from './LoopVideo';
import { Placeholder } from './Placeholder';

interface MediaProps {
  id: MediaId;
  className?: string;
  /** Keep the slot's aspect ratio (off when the layout sets the size). */
  sized?: boolean;
  priority?: boolean;
  /** For videos with a soundtrack: offer a sound switch. They start silent unless `soundOn`. */
  sound?: boolean;
  /** With `sound`: play with sound by default (see LoopVideo). */
  soundOn?: boolean;
  /** For videos: loop only up to here, in seconds. */
  until?: number;
  /** Until the file is supplied, show a labelled placeholder (otherwise nothing). */
  placeholder?: boolean;
}

/**
 * A photo or video from the media register. Until its file is supplied it shows nothing, or a
 * labelled placeholder where `placeholder` asks for one.
 */
export function Media({
  id,
  className,
  sized = true,
  priority = false,
  sound = false,
  soundOn = false,
  until,
  placeholder = false,
}: MediaProps) {
  const slot: MediaSlot = MEDIA[id];
  const style = sized && slot.ratio ? { aspectRatio: slot.ratio } : undefined;

  if (!slot.src) {
    if (!placeholder) return null;
    return <Placeholder kind={slot.kind} label={slot.label} className={className} style={style} />;
  }
  if (slot.kind === 'video') {
    return (
      <LoopVideo
        className={className}
        style={style}
        src={slot.src}
        poster={slot.poster}
        priority={priority}
        sound={sound}
        soundOn={soundOn}
        until={until}
      />
    );
  }
  return (
    <img
      className={className}
      src={slot.src}
      alt={slot.alt ?? ''}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      style={{ ...style, objectFit: 'cover' }}
    />
  );
}
