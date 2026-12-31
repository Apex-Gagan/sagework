import { useState, type CSSProperties } from 'react';
import type { Project } from '../../data/content';
import { cx } from '../../lib/classes';
import { useInView } from '../../lib/useInView';
import { ProjectPhoto } from './ProjectPhoto';

/** Two photos of one project, the earlier over the finished one, with a handle to move between them. */
export function BeforeAfter({ project, className }: { project: Project; className?: string }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.45);
  /** Where the handle was moved to, or null until it is. */
  const [moved, setMoved] = useState<number | null>(null);
  const at = moved ?? (seen ? 50 : 88);
  const { sector, image, imageAlt, beforeImage, beforeAlt, beforeLabel, afterLabel } = project;

  return (
    <div
      ref={ref}
      className={cx('ba', moved === null && 'opening', className)}
      style={{ '--at': `${at}%` } as CSSProperties}
    >
      <ProjectPhoto src={image} alt={`${afterLabel}: ${imageAlt}`} />
      <div className="ba-before">
        <ProjectPhoto src={beforeImage} alt={`${beforeLabel}: ${beforeAlt}`} />
      </div>
      <span className={cx('ba-tag left-4.5', at < 16 && 'opacity-0')}>{beforeLabel}</span>
      <span className={cx('ba-tag right-4.5', at > 84 && 'opacity-0')}>{afterLabel}</span>
      <input
        type="range"
        min={0}
        max={100}
        step={0.5}
        value={at}
        aria-label={`${sector}: how much of “${beforeLabel}” is shown`}
        aria-valuetext={`${Math.round(at)}% ${beforeLabel}`}
        onChange={(event) => setMoved(Number(event.target.value))}
      />
      <span className="ba-edge" aria-hidden="true">
        <span className="ba-knob">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5" />
          </svg>
        </span>
      </span>
    </div>
  );
}
