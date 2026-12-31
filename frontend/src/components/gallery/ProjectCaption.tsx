import type { Project } from '../../data/content';

/** A project's name, and its sector and town, under its photo. */
export function ProjectCaption({ project: { name, sector, place } }: { project: Project }) {
  return (
    <div className="mt-4">
      <h3 className="h4 m-0">{name}</h3>
      <p className="mt-1 mb-0 text-[.9rem] text-muted">{place ? `${sector} · ${place}` : sector}</p>
    </div>
  );
}
