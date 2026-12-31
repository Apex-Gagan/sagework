import { CONTENT, type Project } from '../../data/content';
import { sectionId } from '../../routing/views';

/** The kinds of place, in the order the page shows them. */
const SECTORS: Project['sector'][] = ['Healthcare', 'Institutions', 'Hospitality', 'Offices'];

/** The projects with an earlier photo: sliders, at the top of the page. */
export const PAIRS = CONTENT.projects.filter(({ beforeImage }) => beforeImage);

/** The others, together by kind of place. A kind without any is left out. */
export const GROUPS = SECTORS.map((sector) => ({
  sector,
  id: sectionId('gallery', sector.toLowerCase()),
  projects: CONTENT.projects.filter((project) => project.sector === sector && !project.beforeImage),
})).filter(({ projects }) => projects.length > 0);
