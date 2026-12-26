import { SHOW_PENDING_CONTENT } from '../config/launch';

export const VIEWS = [
  'home',
  'about',
  'approach',
  'what-we-do',
  'knowledge',
  'dr-gutsy',
  'news',
  'contact',
  'privacy',
  'terms',
  'disclaimer',
  'sitemap',
] as const;

export type ViewName = (typeof VIEWS)[number];

export interface Route {
  view: ViewName;
  /** A section within the page, from `/page#section`. */
  section?: string;
}

/** Addresses from the earlier site structure, so old links still land in the right place. */
const MOVED: Record<string, Route> = {
  discover: { view: 'about' },
  founder: { view: 'about', section: 'hero' },
  senses: { view: 'about', section: 'five-senses' },
  gutsy: { view: 'dr-gutsy' },
  research: { view: 'knowledge' },
  work: { view: 'what-we-do' },
  initiatives: { view: 'dr-gutsy' },
};

/** Sections that have moved to another page, by their old address, `page#section`. */
const MOVED_SECTIONS: Record<string, Route> = {
  'approach#adaptation-gap': { view: 'about', section: 'adaptation-gap' },
  'approach#five-senses': { view: 'about', section: 'five-senses' },
};

/** Pages with no approved content yet. With pending content hidden, they lead home. */
export const UNRELEASED: readonly ViewName[] = ['news', 'privacy', 'terms', 'disclaimer'];

const isViewName = (value: string): value is ViewName =>
  (VIEWS as readonly string[]).includes(value) &&
  (SHOW_PENDING_CONTENT || !UNRELEASED.includes(value as ViewName));

const pagePath = (view: ViewName) => (view === 'home' ? '/' : `/${view}`);

/** The address of a page or of a section in it: `/about`, `/about#founder`; home is `/`. */
export const routePath = ({ view, section }: Route) =>
  `${pagePath(view)}${section ? `#${section}` : ''}`;

/** The DOM id of a section, e.g. `about-founder`. */
export const sectionId = (view: ViewName, section: string) => `${view}-${section}`;

const TITLES: Record<ViewName, string> = {
  home: '',
  about: 'About',
  approach: 'Our Approach',
  'what-we-do': 'What We Do',
  knowledge: 'Knowledge',
  'dr-gutsy': 'DrGutsy',
  news: 'News & Media',
  contact: 'Contact',
  privacy: 'Privacy Notice',
  terms: 'Terms of Use',
  disclaimer: 'Disclaimer',
  sitemap: 'Sitemap',
};

/** The browser tab title of a page. */
export const pageTitle = (view: ViewName) =>
  TITLES[view] ? `${TITLES[view]} · Sagework` : 'Sagework';

function resolve(page: string, section: string | undefined): Route | null {
  if (!page) return { view: 'home' };
  if (isViewName(page)) return MOVED_SECTIONS[`${page}#${section}`] ?? { view: page, section };
  const moved = MOVED[page];
  if (!moved) return null;
  return section ? { ...moved, section } : moved;
}

/**
 * Reads the address bar: `/about` is a page, `/about#founder` a section within it. Addresses of
 * the old hash router (`/#about/founder`), old page names and `/about/founder` are rewritten in
 * place to the current form; anything unknown is home.
 */
export function routeFromLocation(): Route {
  const { pathname, search, hash } = window.location;
  const [page = '', inner] = pathname.split('/').filter(Boolean);
  const fragment = hash.slice(1);
  let route: Route;
  if (!page && fragment) {
    // Home has no sections, so a fragment on it is an address from the old hash router.
    const [oldPage = '', oldSection] = fragment.split('/');
    route = resolve(oldPage, oldSection || undefined) ?? { view: 'home' };
  } else {
    route = resolve(page, inner || fragment || undefined) ?? { view: 'home' };
  }
  const path = pagePath(route.view);
  const section = route.section ? `#${route.section}` : '';
  if (path !== pathname || section !== hash) {
    window.history.replaceState(window.history.state, '', `${path}${search}${section}`);
  }
  return route;
}
