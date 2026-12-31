"""
Every address on the site. pages.urls serves them, and the React app gets the same tables with each
page (see addresses), so that moving between pages in the browser follows them too.
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class Page:
    path: str
    title: str
    # No approved content yet: leads home unless site_settings.show_pending is on in the database.
    pending: bool = False
    # For search results and shared links, in at most about 160 characters.
    description: str = ''


# The names are the React app's own (ViewName in frontend/src/routing/views.ts).
PAGES = {
    'home': Page(
        '/',
        'Sagework · Evidence-led advisory and human systems design',
        description='Sagework helps leaders, institutions and organisations identify Human Adaptation '
        'Gaps and design practical systems that support people and performance.',
    ),
    'about': Page('/about', 'About · Sagework'),
    'approach': Page('/approach', 'Our Approach · Sagework'),
    'what-we-do': Page('/what-we-do', 'What We Do · Sagework'),
    'knowledge': Page('/knowledge', 'Knowledge · Sagework'),
    'drgutsy': Page('/drgutsy', 'DrGutsy · Sagework'),
    'gallery': Page('/gallery', 'Photo Gallery · Sagework'),
    'news': Page('/news', 'News & Media · Sagework'),
    'contact': Page('/contact', 'Contact · Sagework'),
    'privacy': Page('/privacy', 'Privacy Notice · Sagework', pending=True),
    'terms': Page('/terms', 'Terms of Use · Sagework', pending=True),
    'disclaimer': Page('/disclaimer', 'Disclaimer · Sagework', pending=True),
    'sitemap': Page('/sitemap', 'Sitemap · Sagework'),
}

# How Google Search Console knows the site is ours: it asks for this address now and again, so it has to
# stay for as long as Search Console is used.
GOOGLE_VERIFICATION = 'google1089a0487b30cdf0.html'

# The site's Google tag container (tagmanager.google.com). What it measures is set up there, not here. It is
# public: everyone who opens a page can read it.
GOOGLE_TAG = 'GTM-54C8R36G'

# Pages of the earlier site, and the page and section that took each one's place.
MOVED = {
    'discover': ('about', ''),
    'founder': ('about', 'hero'),
    'senses': ('about', 'five-senses'),
    'gutsy': ('drgutsy', ''),
    'research': ('knowledge', ''),
    'work': ('what-we-do', ''),
    'initiatives': ('drgutsy', ''),
    # DrGutsy's address until Dec 2026
    'dr-gutsy': ('drgutsy', ''),
}

# Sections that have moved to another page.
MOVED_SECTIONS = {
    ('approach', 'adaptation-gap'): ('about', 'adaptation-gap'),
    ('approach', 'five-senses'): ('about', 'five-senses'),
}


def released(name, show_pending):
    return name in PAGES and (show_pending or not PAGES[name].pending)


def resolve(page, section, show_pending):
    """Where /page/section leads now, as (page, section), or None if it was never an address."""
    if released(page, show_pending):
        return MOVED_SECTIONS.get((page, section), (page, section))
    if page in MOVED:
        to, default = MOVED[page]
        return to, section or default
    return None


def addresses(show_pending):
    """The same tables for the React app. Their types are in frontend/src/routing/views.ts."""
    return {
        'pages': {
            name: {'path': page.path, 'title': page.title}
            for name, page in PAGES.items()
            if released(name, show_pending)
        },
        'moved': {old: {'view': to, 'section': section} for old, (to, section) in MOVED.items()},
        'movedSections': {
            f'{page}#{section}': {'view': to, 'section': new}
            for (page, section), (to, new) in MOVED_SECTIONS.items()
        },
    }
