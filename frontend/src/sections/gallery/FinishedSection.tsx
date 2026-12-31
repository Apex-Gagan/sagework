import { useState } from 'react';
import { PhotoViewer } from '../../components/gallery/PhotoViewer';
import { ProjectCaption } from '../../components/gallery/ProjectCaption';
import { ProjectPhoto } from '../../components/gallery/ProjectPhoto';
import { CONTENT } from '../../data/content';
import { cx } from '../../lib/classes';
import { sectionId } from '../../routing/views';

const PROJECTS = CONTENT.projects.filter(({ beforeImage }) => !beforeImage);

/** How wide each photo is, of twelve columns, row by row. Every row fills the page. */
const ROWS: Record<number, string[]> = {
  1: ['lg:col-span-12'],
  2: ['lg:col-span-7', 'lg:col-span-5'],
  3: ['lg:col-span-4', 'lg:col-span-4', 'lg:col-span-4'],
};

/** A wide photo beside a narrow one, then three, and so on; what is left makes the last rows. */
function spans(count: number): string[] {
  const out: string[] = [];
  for (let row = 0; out.length < count; row++) {
    const left = count - out.length;
    const size = left === 4 ? 2 : Math.min(left, row % 2 ? 3 : 2);
    const widths = ROWS[left === 3 ? 3 : size]!;
    // every other pair the other way round
    out.push(...(widths.length === 2 && row % 4 === 2 ? [...widths].reverse() : widths));
  }
  return out;
}

const SPANS = spans(PROJECTS.length);

/** The projects shown as they are now. A photo opens large. */
export function FinishedSection() {
  const [open, setOpen] = useState<number | null>(null);
  if (PROJECTS.length === 0) return null;
  return (
    <section id={sectionId('gallery', 'finished')} className="anchor sec">
      <div className="wrap">
        <div className="head">
          <div>
            <p className="label">Completed projects</p>
            <h2 className="d2">The finished spaces.</h2>
          </div>
        </div>
        <div className="grid grid-cols-12 gap-x-6 gap-y-12 max-lg:grid-cols-2 max-sm:grid-cols-1">
          {PROJECTS.map((project, i) => (
            <div
              key={project.image}
              className={cx(
                'min-w-0',
                SPANS[i],
                // on tablets the last of an odd number takes the whole row
                PROJECTS.length % 2 === 1 && i === PROJECTS.length - 1 && 'sm:max-lg:col-span-2',
              )}
            >
              <button
                type="button"
                className="group relative block h-[clamp(260px,31vw,440px)] w-full overflow-hidden rounded-panel bg-paper max-sm:aspect-[4/3] max-sm:h-auto"
                aria-label={`Open the photo: ${project.imageAlt}`}
                onClick={() => setOpen(i)}
              >
                <ProjectPhoto
                  src={project.image}
                  alt={project.imageAlt}
                  className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-soft group-hover:scale-[1.03]"
                />
              </button>
              <ProjectCaption project={project} />
            </div>
          ))}
        </div>
      </div>
      <PhotoViewer projects={PROJECTS} index={open} onChange={setOpen} />
    </section>
  );
}
