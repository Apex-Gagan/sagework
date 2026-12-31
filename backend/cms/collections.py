"""
What the CMS edits: each table the site reads, its columns and how each is filled in. Table and column
names are written here and nowhere else; nothing typed into the CMS ever becomes part of a statement.

Each table in database/schema.sql is either here or is one of the CMS's own (cms_users, cms_sessions,
cms_log); cms.tests checks that none is left out.
"""

import re
from dataclasses import dataclass, field
from urllib.parse import parse_qs, urlsplit

from database.neon import query

STATUSES = (('new', 'New'), ('in progress', 'In progress'), ('done', 'Done'))


def reel_code(value):
    """A reel's code, from its address (instagram.com/reel/<code>/) or the code itself."""
    value = value.strip()
    found = re.search(r'instagram\.com/(?:[\w.]+/)?(?:reels?|p)/([\w-]+)', value)
    code = found.group(1) if found else value
    if not re.fullmatch(r'[\w-]{5,40}', code):
        raise ValueError('Paste the reel’s Instagram link, such as https://www.instagram.com/reel/DhFxgUTimUV/')
    return code


def youtube_id(value):
    """A video's id, from its YouTube address in any of its forms, or the id itself."""
    value = value.strip()
    parts = urlsplit(value if '//' in value else f'//{value}')
    host = parts.netloc.lower().removeprefix('www.').removeprefix('m.')
    video = value
    if host == 'youtu.be':
        video = parts.path.strip('/')
    elif host.endswith('youtube.com') or host.endswith('youtube-nocookie.com'):
        video = parse_qs(parts.query).get('v', [''])[0] or parts.path.rstrip('/').rsplit('/', 1)[-1]
    if not re.fullmatch(r'[\w-]{11}', video):
        raise ValueError('Paste the episode’s YouTube link, such as https://www.youtube.com/watch?v=Ep8o_8JPGUI')
    return video


def series_choices():
    return [(row['key'], row['title']) for row in query('select key, title from white_paper_series order by position, key')]


def topic_choices():
    return [(row['name'], row['name']) for row in query('select name from evidence_topics order by position, name')]


@dataclass(frozen=True)
class Field:
    name: str
    label: str
    # text, long (several lines), url, email, date, when (date and time), int, bool, choice, choices
    kind: str = 'text'
    required: bool = True
    help: str = ''
    # for choice and choices: pairs of (value, label), or a function that reads them
    options: tuple | object = ()
    # turns what is typed into what is kept, or raises ValueError with what is wrong
    parse: object = None
    pattern: str = ''
    pattern_message: str = ''
    # set when it is added, and not changed after: other rows refer to it by this
    fixed: bool = False
    # shown, never edited: what a visitor sent
    readonly: bool = False
    default: object = None


@dataclass(frozen=True)
class Collection:
    key: str  # its address: /admin/cms/<key>
    table: str
    title: str
    one: str  # a single one of it, as in "New article"
    group: str
    fields: tuple
    columns: tuple  # shown in the list
    order: str
    pk: str = 'id'
    search: tuple = ()
    intro: str = ''
    # a table that always has exactly one row
    single: bool = False
    can_add: bool = True
    # visitors' messages: what they sent cannot be changed, only followed up
    inbox: bool = False
    # changes show on the site, within a minute
    on_site: bool = True
    by_field: dict = field(default_factory=dict)

    def __post_init__(self):
        self.by_field.update({f.name: f for f in self.fields})


POSITION = Field('position', 'Position', 'int', help='Lower numbers come first.', default=0)
PUBLISHED = Field('published', 'Shown on the site', 'bool', required=False, help='Untick to take it off the site without losing it.', default=True)
FOLLOW_UP = (
    Field('status', 'Status', 'choice', options=STATUSES, default='new'),
    Field('notes', 'Notes for the team', 'long', required=False, help='Not seen by the visitor.'),
)

COLLECTIONS = [
    # ---------- what visitors sent ----------
    Collection(
        'enquiries', 'enquiries', 'Contact enquiries', 'enquiry', 'Inbox',
        fields=(
            Field('received_at', 'Received', 'when', readonly=True),
            Field('name', 'Name', readonly=True),
            Field('email', 'Email', 'email', readonly=True),
            Field('organisation', 'Organisation', readonly=True),
            Field('role', 'Role', readonly=True),
            Field('country', 'Country', readonly=True),
            Field('enquiry_type', 'Enquiry type', readonly=True),
            Field('message', 'Message', 'long', readonly=True),
            *FOLLOW_UP,
        ),
        columns=('name', 'received_at', 'email', 'enquiry_type', 'status'),
        order='received_at desc, id desc',
        search=('name', 'email', 'organisation', 'message'),
        intro='Sent from the form on Contact. What a visitor wrote cannot be changed; keep track of the reply with its status and notes.',
        can_add=False, inbox=True, on_site=False,
    ),
    Collection(
        'article-requests', 'article_requests', 'Full paper requests', 'request', 'Inbox',
        fields=(
            Field('received_at', 'Received', 'when', readonly=True),
            Field('article', 'White paper', readonly=True),
            Field('name', 'Name', readonly=True),
            Field('company', 'Company', readonly=True),
            Field('email', 'Email', 'email', readonly=True),
            Field('mobile', 'Mobile', readonly=True),
            *FOLLOW_UP,
        ),
        columns=('name', 'received_at', 'article', 'email', 'status'),
        order='received_at desc, id desc',
        search=('article', 'name', 'company', 'email'),
        intro='Sent with “Read full article” under a white paper’s summary.',
        can_add=False, inbox=True, on_site=False,
    ),
    # ---------- about ----------
    Collection(
        'sense-stats', 'sense_stats', 'Five Senses figures', 'figure', 'About',
        fields=(
            Field('sense', 'Sense', 'choice', fixed=True, options=(('sight', 'Sight'), ('sound', 'Sound'), ('smell', 'Smell'), ('taste', 'Taste'), ('touch', 'Touch'))),
            Field('focus', 'Focus', help='Such as “Design for cognition”.'),
            Field('figure', 'Figure', pattern=r'[\d.,]+\s*%?', pattern_message='A number, with % if it is a share, such as 26% or 22.2%.', help='Shown large, counting up to it, such as 26% or 22.2%.'),
            Field('finding', 'Finding', 'long', help='The evidence in one line, read on from the figure.'),
            Field('imperative', 'Design imperative', help='Shown in bold.'),
            Field('source_url', 'Source', 'url', required=False, help='The confirmed primary reference, behind a small “Source” link. Until a figure has one, it shows only while “Show unfinished parts” is on in Site settings.'),
            PUBLISHED,
        ),
        columns=('sense', 'figure', 'focus', 'source_url', 'published'),
        order="array_position(array['sight', 'sound', 'smell', 'taste', 'touch'], sense)", pk='sense',
        search=('focus', 'finding', 'imperative'), can_add=False,
        intro='One figure for each sense, beside its film in The Five Senses on About.',
    ),
    # ---------- knowledge ----------
    Collection(
        'articles', 'articles', 'LinkedIn articles', 'article', 'Knowledge',
        fields=(
            Field('title', 'Title'),
            Field('date', 'Date', 'date', help='When it was published.'),
            Field('source', 'Source', required=False, help='Where it was published, such as LinkedIn. Leave empty when it is Sagework’s own.', default='LinkedIn'),
            Field('summary', 'Summary', 'long', required=False, help='A sentence or two shown on its card.'),
            Field('url', 'Link', 'url', help='Where “Read on …” leads, such as the LinkedIn post.'),
            PUBLISHED,
        ),
        columns=('title', 'date', 'source', 'published'),
        order='date desc, id desc',
        search=('title', 'summary', 'source'),
        intro='Dr Shruti Pai’s LinkedIn posts and other articles, on Knowledge under Articles & blogs. The latest comes first.',
    ),
    Collection(
        'white-papers', 'white_papers', 'White papers', 'white paper', 'Knowledge',
        fields=(
            Field('series', 'Series', 'choice', options=series_choices),
            Field('number', 'Number', pattern=r'\d\d', pattern_message='Two digits, such as 01.', help='Two digits, such as 01. Each number is used once in a series.'),
            Field('title', 'Title'),
            Field('summary', 'Summary', 'long', help='Its scope, in a sentence.'),
            Field('file', 'Word document', required=False, help='Its path in the Cloudflare bucket, such as white-papers/Paper_01.docx. Without one, the paper has no “Read the white paper” link. Upload the file to the bucket first.'),
            PUBLISHED,
        ),
        columns=('title', 'series', 'number', 'file', 'published'),
        order='series, number',
        search=('title', 'summary', 'file'),
        intro='The papers in each series on Knowledge, under White papers.',
    ),
    Collection(
        'white-paper-series', 'white_paper_series', 'White paper series', 'series', 'Knowledge',
        fields=(
            Field('key', 'Short name', fixed=True, pattern=r'[a-z0-9-]{1,30}', pattern_message='Lower-case letters, digits and hyphens only.', help='Lower-case, such as ha. The papers refer to it, so it cannot be changed later.'),
            Field('title', 'Title', help='Its tab and its heading.'),
            Field('intro', 'What it examines', 'long'),
            POSITION,
        ),
        columns=('title', 'key', 'position'),
        order='position, key', pk='key', search=('title', 'intro'),
    ),
    Collection(
        'publications', 'publications', 'Research publications', 'publication', 'Knowledge',
        fields=(
            Field('kind', 'Kind', 'choice', options=(('peer', 'Peer-reviewed'), ('pre', 'Preprint')), default='peer'),
            Field('year', 'Year', 'int'),
            Field('title', 'Title'),
            Field('journal', 'Journal'),
            Field('summary', 'Summary', 'long'),
            Field('url', 'Link', 'url'),
            POSITION, PUBLISHED,
        ),
        columns=('title', 'year', 'journal', 'kind', 'published'),
        order='kind, year desc, position, id', search=('title', 'journal', 'summary'),
        intro='Within each kind the latest year comes first, then the position.',
    ),
    Collection(
        'thesis', 'thesis', 'Doctoral thesis', 'thesis', 'Knowledge',
        fields=(
            Field('archive', 'Archive', help='Such as Shodhganga.'),
            Field('title', 'Title'),
            Field('summary', 'Summary', 'long'),
            Field('url', 'Link to the thesis', 'url'),
            Field('handle', 'Permanent address', help='For citing. Not shown on the site.'),
            Field('profile_url', 'ResearchGate profile', 'url'),
        ),
        columns=('title',), order='title', single=True, can_add=False,
    ),
    Collection(
        'evidence', 'evidence_sources', 'Evidence library', 'source', 'Knowledge',
        fields=(
            Field('text', 'Source', 'long', help='The title, with the authors, journal and year if wanted.'),
            Field('topics', 'Topics', 'choices', options=topic_choices),
            Field('url', 'Link', 'url'),
            POSITION, PUBLISHED,
        ),
        columns=('text', 'topics', 'published'),
        order='position, id', search=('text', 'url'),
    ),
    Collection(
        'evidence-topics', 'evidence_topics', 'Evidence topics', 'topic', 'Knowledge',
        fields=(
            Field('name', 'Name', fixed=True, help='Sources refer to it by name, so it cannot be changed later.'),
            POSITION,
        ),
        columns=('name', 'position'), order='position, name', pk='name', search=('name',),
    ),
    # ---------- media ----------
    Collection(
        'reels', 'reels', 'Instagram reels', 'reel', 'Media',
        fields=(
            Field('code', 'Reel', parse=reel_code, help='Paste its Instagram link. Reels with licensed music do not play on other sites: they show “Watch on Instagram”.'),
            Field('title', 'Title', help='Short: it is shown on the card.'),
            Field('tag', 'Topic', help='Shown as a tag on the card.'),
            Field('seconds', 'Length in seconds', 'int'),
            Field('file', 'Video file', required=False, help='Optional: its video in the Cloudflare bucket. It then plays by itself.'),
            Field('poster', 'Cover image', required=False, help='Optional: a cover image in the bucket, for a reel without a video file.'),
            Field('account', 'Account', 'choice', options=(('drshrutipai', 'Dr Shruti Pai: The Sagework Edit, on About'), ('dr.gutsy', 'DrGutsy: on the DrGutsy page')), default='drshrutipai'),
            POSITION, PUBLISHED,
        ),
        columns=('title', 'account', 'tag', 'code', 'position', 'published'),
        order='account desc, position, id', search=('title', 'tag', 'code'),
        intro='Dr Shruti Pai’s reels are in The Sagework Edit on About; DrGutsy’s slide along on the DrGutsy page. Each account’s reels are in order of position.',
    ),
    Collection(
        'podcasts', 'podcasts', 'Podcast episodes', 'episode', 'Media',
        fields=(
            Field('video_id', 'Episode', parse=youtube_id, help='Paste its YouTube link.'),
            Field('title', 'Title'),
            Field('guest', 'Guest'),
            Field('show', 'Show'),
            Field('channel', 'YouTube channel'),
            Field('description', 'Description', 'long'),
            POSITION, PUBLISHED,
        ),
        columns=('title', 'show', 'position', 'published'),
        order='position, id', search=('title', 'guest', 'show'),
    ),
    Collection(
        'news', 'news', 'News & media', 'story', 'Media',
        fields=(
            Field('title', 'Title'),
            Field('date', 'Date', 'date', help='When it was published.'),
            Field('source', 'Outlet', required=False),
            Field('summary', 'Summary', 'long', required=False),
            Field('url', 'Link', 'url'),
            PUBLISHED,
        ),
        columns=('title', 'date', 'source', 'published'),
        order='date desc, id desc', search=('title', 'source', 'summary'),
    ),
    # ---------- what we do ----------
    Collection(
        'services', 'services', 'Services', 'service', 'What we do',
        fields=(
            Field('name', 'Name', help='Each service has its own name.'),
            Field('summary', 'One line', help='For the home page.'),
            Field('detail', 'What Sagework does', 'long', help='For What We Do.'),
            Field('deliverables', 'Deliverables', 'long', help='Indicative only: scope is agreed for each engagement.'),
            POSITION, PUBLISHED,
        ),
        columns=('name', 'position', 'published'), order='position, id', search=('name', 'summary'),
    ),
    Collection(
        'sectors', 'sectors', 'Sectors', 'sector', 'What we do',
        fields=(
            Field('name', 'Name'),
            Field('description', 'Description', 'long', help='Illustrative challenges, not client outcomes.'),
            POSITION, PUBLISHED,
        ),
        columns=('name', 'position', 'published'), order='position, id', search=('name', 'description'),
    ),
    Collection(
        'engagement-models', 'engagement_models', 'Engagement models', 'engagement model', 'What we do',
        fields=(
            Field('name', 'Name'),
            Field('icon', 'Drawing', 'choice', options=(('project', 'Bullseye'), ('advisory', 'Conversation'), ('workshops', 'Presenter at a board'), ('partnership', 'Handshake'))),
            POSITION, PUBLISHED,
        ),
        columns=('name', 'icon', 'position', 'published'), order='position, id',
    ),
    Collection(
        'applications', 'applications', 'SAGE OS applications', 'application', 'What we do',
        fields=(
            Field('name', 'Name'),
            Field('challenge', 'Challenge', 'long'),
            Field('response', 'Response', 'long'),
            POSITION, PUBLISHED,
        ),
        columns=('name', 'position', 'published'), order='position, id', search=('name', 'challenge', 'response'),
        intro='Hypothetical scenarios, always shown as “Illustrative applications”, never as case studies or results.',
    ),
    # ---------- photo gallery ----------
    Collection(
        'projects', 'projects', 'Photo Gallery projects', 'project', 'Media',
        fields=(
            Field('name', 'Name', help='For the team only: it is not shown on the site.'),
            Field('sector', 'Sector', 'choice', options=tuple((s, s) for s in ('Healthcare', 'Institutions', 'Hospitality', 'Offices')), help='All that the page says about whose it is.'),
            Field('image', 'Finished photo', help='Its path in the Cloudflare bucket, such as gallery/2.jpeg. Upload it to the bucket first.'),
            Field('image_alt', 'What the finished photo shows', help='In a few words, for people who cannot see it. Leave out names of institutes.'),
            Field('before_image', 'Before photo', required=False, help='Optional: the same place earlier, such as gallery/1.jpeg. With one, the project becomes a before-and-after slider.'),
            Field('before_alt', 'What the before photo shows', required=False, help='In a few words, for people who cannot see it.'),
            Field('before_label', 'Name of the first side', help='Shown on the slider, such as Before or Design.', default='Before'),
            Field('after_label', 'Name of the second side', help='Shown on the slider, such as After or Built.', default='After'),
            POSITION, PUBLISHED,
        ),
        columns=('name', 'sector', 'before_image', 'position', 'published'), order='position, id', search=('name', 'sector'),
        intro='Client projects on the Photo Gallery page: the ones with a before photo as sliders at the top, the others as finished photos below.',
    ),
    # ---------- DrGutsy, site ----------
    Collection(
        'gutsy-personalities', 'gutsy_personalities', 'DrGutsy personalities', 'personality', 'DrGutsy',
        fields=(
            Field('name', 'Name', help='As in “The Listener”.'),
            Field('also_called', 'Also called', required=False, help='Optional: other names she goes by, as in “Researcher · Adventurer”.'),
            Field('driven_by', 'Driven by', help='Shown above her name, as in “Empathy and compassion”.'),
            Field('personality', 'Personality', 'long'),
            Field('aura', 'Aura', 'long'),
            Field('perception', 'How women see her', 'long', help='In their own words, without quotation marks: the page adds them.'),
            Field('image', 'Portrait', help='Its path in the Cloudflare bucket, as in drgutsy/LISTENER.png. Shown tall, at 9:16, so keep her face in the upper third.'),
            Field('face_x', 'Face: across', 'int', help='Where the middle of her glasses is, as a percentage of the portrait’s width: 0 is the left edge, 100 the right. The cards zoom in so that the five faces line up.', default=50),
            Field('face_y', 'Face: down', 'int', help='Where the middle of her glasses is, as a percentage of the portrait’s height: 0 is the top.', default=25),
            Field('face_width', 'Face: glasses width', 'int', required=False, help='How wide her glasses are, as a percentage of the portrait’s width. 0 shows the portrait as it is, without lining her face up.', default=0),
            Field('hero_position', 'Place in the hero', 'int', help='Left to right in the fan at the top of the page: with five, 3 is the middle one, in front.', default=0),
            Field('position', 'Position', 'int', help='The order of the cards: lower numbers come first.', default=0),
            PUBLISHED,
        ),
        columns=('name', 'driven_by', 'position', 'hero_position', 'published'), order='position, id', search=('name', 'driven_by', 'personality'),
        intro='The five personalities on the DrGutsy page, with their portraits.',
    ),
    Collection(
        'gutsy-social-links', 'gutsy_social_links', 'DrGutsy social accounts', 'account', 'DrGutsy',
        fields=(
            Field('network', 'Network', 'choice', fixed=True, options=(('instagram', 'Instagram'), ('facebook', 'Facebook'), ('tiktok', 'TikTok'), ('youtube', 'YouTube'), ('linkedin', 'LinkedIn'))),
            Field('name', 'Name', help='The network’s name, shown on the link.'),
            Field('account', 'Account', help='Shown on the link, as in @dr.gutsy.'),
            Field('url', 'Link', 'url'),
            POSITION, PUBLISHED,
        ),
        columns=('network', 'account', 'position', 'published'), order='position', pk='network',
        intro='DrGutsy’s own accounts, beside her reels on the DrGutsy page. The footer’s icons are under Site.',
    ),
    Collection(
        'questions', 'questions', 'DrGutsy questions', 'question', 'DrGutsy',
        fields=(
            Field('topic', 'Topic'),
            Field('question', 'Question'),
            Field('answer', 'Answer', 'long'),
            POSITION, PUBLISHED,
        ),
        columns=('question', 'topic', 'position', 'published'), order='position, id', search=('topic', 'question', 'answer'),
    ),
    Collection(
        'social-links', 'social_links', 'Social accounts', 'account', 'Site',
        fields=(
            Field('network', 'Network', 'choice', fixed=True, options=(('instagram', 'Instagram'), ('facebook', 'Facebook'), ('tiktok', 'TikTok'), ('youtube', 'YouTube'), ('linkedin', 'LinkedIn'))),
            Field('name', 'Name', help='Shown when the icon is hovered.'),
            Field('account', 'Account', help='Read out with the name by screen readers.'),
            Field('url', 'Link', 'url'),
            POSITION, PUBLISHED,
        ),
        columns=('network', 'account', 'position', 'published'), order='position', pk='network',
        intro='Sagework’s icons in the footer. DrGutsy’s own accounts are under DrGutsy.',
    ),
    Collection(
        'settings', 'site_settings', 'Site settings', 'settings', 'Site',
        fields=(
            Field('show_pending', 'Show unfinished parts', 'bool', required=False, help='Shows the pages, sections and menu entries with no approved content yet, with placeholders for the team to review. Untick before launch.'),
            Field('show_books', 'Show Books & Publications', 'bool', required=False, help='Its menu entry and its section on Knowledge.'),
        ),
        columns=(), order='id', single=True, can_add=False,
    ),
]

BY_KEY = {collection.key: collection for collection in COLLECTIONS}

GROUPS = ('Inbox', 'About', 'Knowledge', 'Media', 'What we do', 'DrGutsy', 'Site')
NAVIGATION = [
    (group, [(c.key, c.title) for c in COLLECTIONS if c.group == group]) for group in GROUPS
]
