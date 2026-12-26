import { SHOW_BOOKS, SHOW_PENDING_CONTENT } from '../config/launch';
import { CONTENT } from './content';
import type { ViewName } from '../routing/views';

export interface NavItem {
  label: string;
  to: ViewName;
  section?: string;
  /** No approved content yet: shown only while SHOW_PENDING_CONTENT is on. */
  pending?: boolean;
}

/** An item with a further submenu beside its own link. */
export interface NavSubmenu extends NavItem {
  items: NavItem[];
}

export type NavEntry = NavItem | NavSubmenu;

export const isSubmenu = (entry: NavEntry): entry is NavSubmenu => 'items' in entry;

export interface NavGroup extends Omit<NavItem, 'to'> {
  /** The page it opens. Left out while its page is not built: the entry then links to '#'. */
  to?: ViewName;
  items?: NavEntry[];
  /** Pages that light up this menu entry. */
  views: ViewName[];
}

/** The parts of Research: its submenu, and the tabs under the Research section. */
export const RESEARCH_SECTIONS = [
  { label: 'Academic Research', to: 'knowledge', section: 'academic-research' },
  { label: 'White Papers', to: 'knowledge', section: 'white-papers' },
  { label: 'Evidence Library', to: 'knowledge', section: 'evidence' },
] satisfies NavItem[];

/** Primary navigation, as agreed in the 26 Nov 2026 website strategy deck. */
const NAVIGATION: NavGroup[] = [
  { label: 'Home', to: 'home', views: ['home'] },
  {
    label: 'About',
    to: 'about',
    views: ['about'],
    items: [
      { label: 'About Sagework', to: 'about', section: 'sagework' },
      { label: 'Vision & Philosophy', to: 'about', section: 'vision' },
      { label: 'Founder', to: 'about', section: 'hero' },
      { label: 'Our Expertise', to: 'about', section: 'expertise' },
    ],
  },
  {
    label: 'Our Approach',
    to: 'approach',
    views: ['approach'],
    items: [
      { label: 'SAGE Triad', to: 'approach', section: 'sage-triad' },
      { label: 'SAGE OS', to: 'approach', section: 'sage-os' },
    ],
  },
  {
    label: 'What We Do',
    to: 'what-we-do',
    views: ['what-we-do'],
    items: [
      { label: 'Services', to: 'what-we-do', section: 'services' },
      { label: 'Sectors We Serve', to: 'what-we-do', section: 'sectors' },
      { label: 'Engagement Models', to: 'what-we-do', section: 'engagement' },
    ],
  },
  {
    label: 'Knowledge',
    to: 'knowledge',
    views: ['knowledge'],
    items: [
      { label: 'Research', to: 'knowledge', section: 'research', items: RESEARCH_SECTIONS },
      {
        label: 'Articles & Blogs',
        to: 'knowledge',
        section: 'articles',
        pending: CONTENT.articles.length === 0,
      },
      ...(SHOW_BOOKS
        ? [
            {
              label: 'Books & Publications',
              to: 'knowledge',
              section: 'books',
              pending: true,
            } as const,
          ]
        : []),
    ],
  },
  {
    // Opens DrGutsy directly; further initiatives join the menu when ready.
    label: 'Our Initiatives',
    to: 'dr-gutsy',
    views: ['dr-gutsy'],
    items: [{ label: 'DrGutsy', to: 'dr-gutsy' }],
  },
  // No page yet: in the menu, linking to '#', until the gallery is built.
  { label: 'Photo Gallery', views: [] },
  {
    label: 'News & Media',
    to: 'news',
    views: ['news'],
    pending: true,
    items: [{ label: 'Podcast', to: 'news', section: 'podcast', pending: true }],
  },
];

const shown = (item: { pending?: boolean }) => SHOW_PENDING_CONTENT || !item.pending;

export const PRIMARY_NAV: NavGroup[] = NAVIGATION.filter(shown).map((group) => ({
  ...group,
  items: group.items
    ?.filter(shown)
    .map((entry) => (isSubmenu(entry) ? { ...entry, items: entry.items.filter(shown) } : entry)),
}));

/** Whether a menu entry opens a page of the site (the Photo Gallery has none yet). */
export const hasPage = (group: NavGroup): group is NavGroup & { to: ViewName } =>
  group.to !== undefined;

export const CONTACT_LINK: NavItem = { label: 'Contact Us', to: 'contact' };
