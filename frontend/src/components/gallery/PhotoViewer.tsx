import { useEffect, useRef } from 'react';
import type { Project } from '../../data/content';
import { imageUrl } from '../../lib/imageUrl';

interface PhotoViewerProps {
  projects: Project[];
  /** Which one is open; null keeps the viewer closed. */
  index: number | null;
  onChange: (index: number | null) => void;
}

const BUTTON =
  'grid size-12 place-items-center rounded-full bg-paper text-[1.35rem] leading-none transition-[background] hover:bg-lime';

/** The finished photos, large, one at a time. Arrow keys move between them; Escape closes it. */
export function PhotoViewer({ projects, index, onChange }: PhotoViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const project = index === null ? null : projects[index];
  const step = (by: number) =>
    index !== null && onChange((index + by + projects.length) % projects.length);

  useEffect(() => {
    const dialog = dialogRef.current!;
    if (project && !dialog.open) dialog.showModal();
    else if (!project && dialog.open) dialog.close();
  }, [project]);

  return (
    <dialog
      ref={dialogRef}
      className="max-h-none max-w-none rounded-panel bg-white p-4 text-ink backdrop:bg-[rgba(243,243,239,.94)] md:p-5"
      aria-label={project?.name}
      onClose={() => onChange(null)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') step(1);
        if (event.key === 'ArrowLeft') step(-1);
      }}
      onClick={(event) => {
        // A click on the backdrop lands on the dialog itself.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      {project && (
        <>
          <img
            key={project.image}
            className="mx-auto block max-h-[calc(100dvh-190px)] max-w-[min(1200px,calc(100vw-72px))] rounded-[18px]"
            src={imageUrl(project.image)}
            alt={project.imageAlt}
          />
          <div className="mt-4 flex items-center justify-between gap-5">
            <div aria-live="polite">
              <p className="h4 m-0">{project.name}</p>
              <p className="m-0 text-[.9rem] text-muted">
                {project.place ? `${project.sector} · ${project.place}` : project.sector}
              </p>
            </div>
            <div className="flex flex-none gap-2">
              <button type="button" className={BUTTON} aria-label="Previous photo" onClick={() => step(-1)}>
                ←
              </button>
              <button type="button" className={BUTTON} aria-label="Next photo" onClick={() => step(1)}>
                →
              </button>
              <button type="button" className={BUTTON} aria-label="Close" onClick={() => dialogRef.current?.close()}>
                ×
              </button>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
