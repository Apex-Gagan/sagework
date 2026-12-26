import { CONTENT } from '../data/content';

/**
 * Sections and menu items that have no approved content yet are built with visible placeholders
 * so the team can review the structure. To hide all of them before launch, set `show_pending` to
 * false in the database's `site_settings`.
 */
export const SHOW_PENDING_CONTENT = CONTENT.settings.showPending;

/** Books & Publications: its menu entry and its section on Knowledge (`show_books`, same table). */
export const SHOW_BOOKS = CONTENT.settings.showBooks;

/**
 * The founder's extended biography on About mentions her pregnancy, her family and the sale of her
 * business. The 24 Dec 2026 editorial script asks for Dr Pai's approval before any of it is public,
 * so it stays out of the site until this is set to true. It is set here, not in the database, so
 * that until then the text is not even in the files visitors download.
 */
export const SHOW_FOUNDER_STORY: boolean = false;
