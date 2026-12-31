import { useState } from 'react';
import { imageUrl } from '../../lib/imageUrl';
import { Placeholder } from '../shared/Placeholder';

interface ProjectPhotoProps {
  /** Its path in the R2 bucket. */
  src: string;
  alt: string;
  className?: string;
}

/** A project's photo, or a labelled placeholder while its file is not in the bucket yet. */
export function ProjectPhoto({ src, alt, className }: ProjectPhotoProps) {
  const [missing, setMissing] = useState(false);
  if (missing) return <Placeholder kind="image" label={alt} className="absolute inset-0 rounded-none border-0" />;
  return (
    <img
      className={className}
      src={imageUrl(src)}
      alt={alt}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setMissing(true)}
    />
  );
}
