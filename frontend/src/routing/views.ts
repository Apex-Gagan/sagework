import { ADDRESSES } from '../data/content';

/** The site's pages, by the names Django gives them (backend/pages/site.py). */
export type ViewName =
  | 'home'
  | 'about'
  | 'approach'
  | 'what-we-do'
  | 'knowledge'
  | 'drgutsy'
  | 'gallery'
  | 'news'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'disclaimer'
  | 'sitemap';

export interface Route {
  view: ViewName;
  /** A section within the page, from `/page#section`. */
  section?: string;
}

/**
 * Every address on the site, as Django serves them. Moving from page to page happens in the browser
 * and has to follow the same tables.
 */
export interface Addresses {
  /** The pages that can be opened: unreleased ones are missing while pending content is hidden. */
  pages: Partial<Record<ViewName, { path: string; title: string }>>;
  /** Pages of the earlier site, and what took their place. */
  moved: Record<string, Required<Route>>;
  /** Sections that have moved to another page, by their old address, `page#section`. */
  movedSections: Record<string, Required<Route>>;
}

const isViewName = (value: string): value is ViewName => value in ADDRESSES.pages;

const pagePath = (view: ViewName) => ADDRESSES.pages[view]?.path ?? '/';

/** The address of a page or of a section in it: `/about`, `/about#founder`; home is `/`. */
export const routePath = ({ view, section }: Route) =>
  `${pagePath(view)}${section ? `#${section}` : ''}`;

/** The DOM id of a section, e.g. `about-founder`. */
export const sectionId = (view: ViewName, section: string) => `${view}-${section}`;

/** The browser tab title of a page. */
export const pageTitle = (view: ViewName) => ADDRESSES.pages[view]?.title ?? 'Sagework';

/** Where a page and section named in the address bar are now, or null if they never were. */
function resolve(page: string, section: string | undefined): Route | null {
  if (!page) return { view: 'home' };
  if (isViewName(page)) {
    return ADDRESSES.movedSections[`${page}#${section}`] ?? { view: page, section };
  }
  const moved = ADDRESSES.moved[page];
  return moved ? { view: moved.view, section: section || moved.section || undefined } : null;
}

/**
 * Reads the address bar: `/about` is a page, `/about#founder` a section within it. Django has
 * already led old pages to where they are now; what follows a `#` never reaches it, so sections that
 * have moved and addresses of the old hash router (`/#about/founder`) are rewritten here.
 */
export function routeFromLocation(): Route {
  const { pathname, search, hash } = window.location;
  const page = pathname.slice(1);
  const fragment = hash.slice(1);
  let route: Route;
  if (!page && fragment) {
    // Home has no sections, so a fragment on it is an address from the old hash router.
    const [oldPage = '', oldSection] = fragment.split('/');
    route = resolve(oldPage, oldSection || undefined) ?? { view: 'home' };
  } else {
    route = resolve(page, fragment || undefined) ?? { view: 'home' };
  }
  const path = pagePath(route.view);
  const section = route.section ? `#${route.section}` : '';
  if (path !== pathname || section !== hash) {
    window.history.replaceState(window.history.state, '', `${path}${search}${section}`);
  }
  return route;
}
