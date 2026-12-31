import type { Project } from '../../data/content';

/** What kind of place a project is, under its photo. */
export function ProjectCaption({ project: { sector } }: { project: Project }) {
  return <p className="h4 mt-4 mb-0">{sector}</p>;
}
