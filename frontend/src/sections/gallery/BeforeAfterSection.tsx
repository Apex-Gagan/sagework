import { BeforeAfter } from '../../components/gallery/BeforeAfter';
import { ProjectCaption } from '../../components/gallery/ProjectCaption';
import { CONTENT } from '../../data/content';
import { cx } from '../../lib/classes';
import { sectionId } from '../../routing/views';

const PROJECTS = CONTENT.projects.filter(({ beforeImage }) => beforeImage);

/** The projects with an earlier photo: the first across the page when that leaves pairs below it. */
export function BeforeAfterSection() {
  if (PROJECTS.length === 0) return null;
  const odd = PROJECTS.length % 2 === 1;
  return (
    <section id={sectionId('gallery', 'before-after')} className="anchor sec bg-paper">
      <div className="wrap">
        <div className="head">
          <div>
            <p className="label">Before and after</p>
            <h2 className="d2">See the change.</h2>
          </div>
          <p>Drag the handle to compare.</p>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 max-md:grid-cols-1">
          {PROJECTS.map((project, i) => {
            const wide = odd && i === 0;
            return (
              <div key={project.image} className={cx('min-w-0', wide && 'col-span-full')}>
                <BeforeAfter
                  project={project}
                  className={wide ? 'aspect-[16/9] max-md:aspect-[5/4]' : 'aspect-square'}
                />
                <ProjectCaption project={project} />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
