import json
import re
from pathlib import Path
from unittest.mock import patch
from xml.etree import ElementTree

from django.conf import settings
from django.test import SimpleTestCase

from content import store
from database.neon import DatabaseError

from .site import MOVED, PAGES

# Enough of the content for Django itself: it only looks at the settings.
CONTENT = {'settings': {'showPending': True, 'showBooks': False}, 'reels': [{'title': '</script>'}]}
BUILT = {'script': 'assets/main.js', 'imports': ['assets/three.js'], 'styles': ['assets/main.css']}


class SiteTestCase(SimpleTestCase):
    """The site with content of its own, so that no test needs the database."""

    show_pending = True

    def setUp(self):
        content = {**CONTENT, 'settings': {'showPending': self.show_pending, 'showBooks': False}}
        for target, value in (
            ('pages.views.site_content', content),
            ('pages.views.built_files', BUILT),
        ):
            patcher = patch(target, return_value=value)
            patcher.start()
            self.addCleanup(patcher.stop)


class PageTests(SiteTestCase):
    def test_every_page_opens_with_its_title_and_the_content(self):
        for name, page in PAGES.items():
            with self.subTest(name):
                response = self.client.get(page.path)
                self.assertEqual(response.status_code, 200)
                html = response.content.decode()
                self.assertIn(f'<title>{page.title.replace("&", "&amp;")}</title>', html)
                self.assertIn('src="/static/assets/main.js"', html)
                self.assertIn('href="/static/assets/main.css"', html)
                data = re.search(r'<script id="site-data"[^>]*>(.*?)</script>', html, re.S)[1]
                self.assertEqual(json.loads(data)['content'], CONTENT)
                self.assertEqual(set(json.loads(data)['addresses']['pages']), set(PAGES))

    def test_home_describes_itself_to_search_engines_and_shared_links(self):
        home = PAGES['home']
        self.assertLessEqual(len(home.title), 60)
        self.assertLessEqual(len(home.description), 160)
        with self.settings(DEVELOPMENT=False):
            html = self.client.get('/').content.decode()
        for tag in (
            f'<meta name="description" content="{home.description}" />',
            f'<meta property="og:title" content="{home.title}" />',
            '<meta property="og:url" content="https://testserver/" />',
            '<meta property="og:image" content="https://testserver/static/share.png" />',
        ):
            self.assertIn(tag, html)
        self.assertTrue((settings.BASE_DIR.parent / 'frontend' / 'public' / 'share.png').exists())

    def test_the_google_tag_comes_first_on_every_live_page_only(self):
        tag = '<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-54C8R36G"></script>'
        for page in PAGES.values():
            with self.subTest(page.path), self.settings(DEVELOPMENT=False):
                html = self.client.get(page.path).content.decode()
                self.assertTrue(html.split('<head>')[1].strip().startswith(tag))
                # browsers look for the character set in the first 1024 bytes
                self.assertIn('<meta charset="utf-8" />', html[:1024])
        with self.settings(DEVELOPMENT=True):
            self.assertNotIn('googletagmanager', self.client.get('/').content.decode())

    def test_pages_can_be_kept_by_a_cdn_and_set_no_cookies(self):
        response = self.client.get('/')
        self.assertIn('s-maxage=60', response['Cache-Control'])
        self.assertFalse(response.cookies)

    def test_pages_only_answer_reading(self):
        self.assertEqual(self.client.post('/about').status_code, 405)


class HiddenPageTests(SiteTestCase):
    show_pending = False

    def test_unfinished_pages_lead_home(self):
        for name, page in PAGES.items():
            with self.subTest(name):
                response = self.client.get(page.path)
                if page.pending:
                    self.assertRedirects(response, '/', fetch_redirect_response=False)
                else:
                    self.assertEqual(response.status_code, 200)


class AddressTests(SiteTestCase):
    def assertLeads(self, address, to, status=301):
        with self.subTest(address):
            response = self.client.get(address)
            self.assertEqual((response.status_code, response['Location']), (status, to))

    def test_old_pages_lead_to_their_new_place(self):
        for old, (to, section) in MOVED.items():
            self.assertLeads(f'/{old}', PAGES[to].path + (f'#{section}' if section else ''))

    def test_sections_and_slashes(self):
        self.assertLeads('/about/founder', '/about#founder')
        self.assertLeads('/about/', '/about')
        self.assertLeads('/approach/five-senses', '/about#five-senses')
        self.assertLeads('/research/white-papers', '/knowledge#white-papers')
        self.assertLeads('/founder?from=card', '/about?from=card#hero')

    def test_the_sitemap_lists_every_finished_page(self):
        with self.settings(DEVELOPMENT=False):
            response = self.client.get('/sitemap.xml')
        self.assertEqual(response['Content-Type'], 'application/xml')
        found = [loc.text for loc in ElementTree.fromstring(response.content).findall('.//{*}loc')]
        finished = [f'https://testserver{page.path}' for page in PAGES.values() if not page.pending]
        self.assertEqual(found, finished)

    def test_robots_lead_to_the_sitemap(self):
        with self.settings(DEVELOPMENT=False):
            response = self.client.get('/robots.txt')
        self.assertTrue(response['Content-Type'].startswith('text/plain'))
        self.assertIn('Sitemap: https://testserver/sitemap.xml', response.content.decode())
        self.assertNotIn('Disallow', response.content.decode())

    def test_google_finds_its_verification_file(self):
        response = self.client.get('/google1089a0487b30cdf0.html')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.content, b'google-site-verification: google1089a0487b30cdf0.html')

    def test_unknown_addresses_lead_home(self):
        self.assertLeads('/nothing-here', '/', status=302)
        self.assertLeads('/sample-2', '/', status=302)

    def test_the_icon_is_found(self):
        self.assertLeads('/favicon.ico', '/static/favicon.ico', status=302)
        public = Path(__file__).resolve().parents[2] / 'frontend' / 'public'
        icons = re.findall(
            r'<link rel="(?:apple-touch-)?icon" href="/static/([^"]+)"',
            self.client.get('/').content.decode(),
        )
        self.assertEqual(len(icons), 3)
        for icon in icons:
            self.assertTrue((public / icon).is_file(), icon)

    def test_missing_files_are_missing(self):
        for address in ('/favicon.png', '/static/assets/gone.js', '/api/nothing', '/forms/nothing', '/ads.txt'):
            with self.subTest(address):
                self.assertEqual(self.client.get(address).status_code, 404)


class NamesTests(SimpleTestCase):
    def test_react_knows_the_same_pages(self):
        source = Path(__file__).resolve().parents[2] / 'frontend' / 'src' / 'routing' / 'views.ts'
        names = source.read_text(encoding='utf-8').split('export type ViewName =')[1].split(';')[0]
        self.assertEqual(re.findall(r"'([\w-]+)'", names), list(PAGES))


class ContentTests(SimpleTestCase):
    def setUp(self):
        for name, value in (('_content', None), ('_read_at', 0.0)):
            patcher = patch.object(store, name, value)
            patcher.start()
            self.addCleanup(patcher.stop)

    def test_it_is_read_once_a_minute(self):
        headers = {'Authorization': f'Bearer {settings.API_TOKEN}'}
        with (
            patch('content.store.query', return_value=[{'content': CONTENT}]) as query,
            patch('content.store.time.monotonic') as now,
        ):
            now.return_value = 1000
            self.assertEqual(self.client.get('/api/content', headers=headers).json(), CONTENT)
            now.return_value = 1059
            store.site_content()
            self.assertEqual(query.call_count, 1)
            now.return_value = 1061
            store.site_content()
            self.assertEqual(query.call_count, 2)

    def test_the_site_stays_up_while_the_database_is_away(self):
        with (
            patch('content.store.query', return_value=[{'content': CONTENT}]) as query,
            patch('content.store.time.monotonic', return_value=1000) as now,
        ):
            store.site_content()
            query.side_effect = DatabaseError('away')
            now.return_value = 2000
            with self.assertLogs('content.store', 'ERROR'):
                self.assertEqual(store.site_content(), CONTENT)
