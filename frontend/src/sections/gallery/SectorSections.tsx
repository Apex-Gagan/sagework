import { useState } from 'react';
import { PhotoViewer } from '../../components/gallery/PhotoViewer';
import { ProjectPhoto } from '../../components/gallery/ProjectPhoto';
import { cx } from '../../lib/classes';
import { GROUPS } from './groups';

/** Every photo in the groups' own order, for the viewer to step through. */
const PHOTOS = GROUPS.flatMap(({ projects }) => projects);

/** How wide each photo is, of twelve columns, row by row. Every row fills the page. */
const ROWS: Record<number, string[]> = {
  1: ['lg:col-span-12'],
  2: ['lg:col-span-7', 'lg:col-span-5'],
  3: ['lg:col-span-4', 'lg:col-span-4', 'lg:col-span-4'],
};

/** A wide photo beside a narrow one, then three, and so on; `flip` puts the narrow one first. */
function spans(count: number, flip: boolean): string[] {
  const out: string[] = [];
  for (let row = 0; out.length < count; row++) {
    const left = count - out.length;
    const size = left === 3 ? 3 : left === 4 ? 2 : Math.min(left, row % 2 ? 3 : 2);
    const widths = ROWS[size]!;
    out.push(...(size === 2 && (row % 4 === 2) !== flip ? [...widths].reverse() : widths));
  }
  return out;
}

/** The finished projects, one section for each kind of place. A photo opens large. */
export function SectorSections() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <PhotoViewer projects={PHOTOS} index={open} onChange={setOpen} />
      {GROUPS.map(({ sector, id, projects }, group) => {
        const widths = spans(projects.length, group % 2 === 1);
        return (
          <section key={sector} id={id} className="anchor sec last:pb-0 max-md:scroll-mt-[calc(var(--navh,73px)+18px)]">
            <div className="wrap">
              <h2 className="d2 mb-[clamp(24px,3vw,44px)]">{sector}</h2>
              <div className="grid grid-cols-12 gap-6 max-lg:grid-cols-2 max-sm:grid-cols-1">
                {projects.map((project, i) => (
                  <button
                    type="button"
                    key={project.image}
                    className={cx(
                      'group relative block h-[clamp(260px,31vw,440px)] w-full min-w-0 overflow-hidden rounded-panel bg-paper max-sm:aspect-[4/3] max-sm:h-auto',
                      widths[i],
                      // on tablets the last of an odd number takes the whole row
                      projects.length % 2 === 1 && i === projects.length - 1 && 'sm:max-lg:col-span-2',
                    )}
                    aria-label={`Open the photo: ${project.imageAlt}`}
                    onClick={() => setOpen(PHOTOS.indexOf(project))}
                  >
                    <ProjectPhoto
                      src={project.image}
                      alt={project.imageAlt}
                      className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-soft group-hover:scale-[1.03]"
                    />
                  </button>
                ))}
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
