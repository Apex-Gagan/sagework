import { CONTENT } from '../../data/content';
import { sectionId } from '../../routing/views';

/** Sectors We Serve: where the work applies. */
export function SectorsSection() {
  return (
    <section id={sectionId('what-we-do', 'sectors')} className="anchor sec">
      <div className="wrap">
        <div className="head">
          <div>
            <p className="label">Sectors we serve</p>
            <h2 className="d2">Health is shaped wherever people spend their lives.</h2>
          </div>
          <p>
            The context changes, but the principle remains the same: design for people as whole
            human systems.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-4 max-[1061px]:grid-cols-2 max-sm:grid-cols-1">
          {CONTENT.sectors.map(({ name, description }, i) => (
            <div className="flex min-w-0 flex-col gap-3.5 rounded-card bg-paper p-7.5 transition-[background] duration-350 hover:bg-paper-2" key={name}>
              <span className="text-[.78rem] font-medium tracking-[.08em] text-muted uppercase">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="h4 m-0">{name}</h3>
              <p className="m-0 text-[.95rem] text-ink-2">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
