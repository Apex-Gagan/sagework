import re
from base64 import b64encode
from unittest.mock import patch
from urllib.parse import quote, urlsplit

from django.conf import settings
from django.test import SimpleTestCase

from config.urls import urlpatterns
from database.neon import DatabaseError
from pages.site import PAGES

API = [f'/{url.pattern}' for url in urlpatterns if str(url.pattern).startswith('api/')]
FORMS = [f'/{url.pattern}' for url in urlpatterns if str(url.pattern).startswith('forms/')]
CONTENT = {'settings': {'showPending': True, 'showBooks': False}}
REQUEST = {
    'article': 'The Human Adaptation Gap',
    'name': 'Asha Rao',
    'company': 'Example Ltd',
    'email': 'asha@example.com',
}
JSON = 'application/json'


def bearer(token):
    return {'Authorization': f'Bearer {token}'}


class ApiTestCase(SimpleTestCase):
    """The API without its database."""

    def setUp(self):
        for name, value in (
            ('query', patch('enquiries.views.query')),
            ('content', patch('content.views.site_content', return_value=CONTENT)),
            ('page_content', patch('pages.views.site_content', return_value=CONTENT)),
            # emailing the forms is tested in enquiries.tests
            ('notify', patch('enquiries.views.notify')),
        ):
            setattr(self, name, value.start())
            self.addCleanup(value.stop)


class TokenTests(ApiTestCase):
    def test_nothing_in_the_api_answers_without_the_token(self):
        token = settings.API_TOKEN
        wrong = [
            {},
            {'Authorization': token},
            {'Authorization': 'Bearer'},
            {'Authorization': f'Basic {token}'},
            *(bearer(bad) for bad in ('', 'wrong', token[:-1], f'{token}x', token.swapcase(), 'é')),
            # The browser's way in, tried on the API itself.
            {'Sec-Fetch-Site': 'same-origin', 'Origin': 'http://testserver'},
        ]
        self.assertGreaterEqual(len(API), 3)
        for address in API:
            for headers in wrong:
                for method in ('get', 'post', 'put', 'options'):
                    with self.subTest(f'{method} {address}', sent=list(headers)):
                        response = getattr(self.client, method)(
                            address, data=REQUEST, content_type=JSON, headers=headers
                        )
                        self.assertEqual(response.status_code, 401)
                        self.assertEqual(response.json(), {'errors': {}})
        self.assertEqual(self.client.get(f'/api/content?token={token}').status_code, 401)
        self.query.assert_not_called()
        self.content.assert_not_called()

    def test_the_token_opens_it_and_nothing_is_cached(self):
        response = self.client.get('/api/content', headers=bearer(settings.API_TOKEN))
        self.assertEqual(response.json(), CONTENT)
        self.assertEqual(response['Cache-Control'], 'private, no-store')
        self.assertEqual(self.client.get('/api/content')['Cache-Control'], 'private, no-store')
        self.assertEqual(
            self.client.get('/api/enquiries', headers=bearer(settings.API_TOKEN)).status_code, 405
        )


class BrowserTests(ApiTestCase):
    def post(self, headers, address='/forms/article-requests'):
        return self.client.post(address, REQUEST, content_type=JSON, headers=headers)

    def test_a_form_of_this_site_is_kept_without_the_browser_knowing_the_token(self):
        for headers in ({'Sec-Fetch-Site': 'same-origin'}, {'Origin': 'http://testserver'}):
            with self.subTest(headers):
                response = self.post(headers)
                self.assertEqual((response.status_code, response.json()), (201, {}))
        self.assertEqual(self.query.call_count, 2)

    def test_other_sites_cannot_post_here(self):
        for headers in (
            {},
            {'Sec-Fetch-Site': 'cross-site'},
            {'Sec-Fetch-Site': 'same-site'},
            {'Sec-Fetch-Site': 'none'},
            {'Sec-Fetch-Site': 'cross-site', 'Origin': 'http://testserver'},
            {'Origin': 'https://evil.example'},
            {'Origin': 'http://testserver.evil.example'},
            {'Origin': 'null'},
        ):
            for address in FORMS:
                with self.subTest(address, sent=headers):
                    self.assertEqual(self.post(headers, address).status_code, 403)
        self.query.assert_not_called()

    def test_forms_can_only_be_sent(self):
        for address in FORMS:
            response = self.client.get(address, headers={'Sec-Fetch-Site': 'same-origin'})
            self.assertEqual(response.status_code, 405)


class SecretTests(ApiTestCase):
    """Nothing that reaches a browser may hold a secret, in any of the ways it could be written."""

    def setUp(self):
        super().setUp()
        address = urlsplit(settings.DATABASE_URL)
        secrets = [settings.API_TOKEN, settings.DATABASE_URL, address.password, address.hostname]
        secrets += [settings.EMAIL_HOST_PASSWORD] if settings.EMAIL_HOST_PASSWORD else []
        self.traces = set()
        for secret in secrets:
            encoded = b64encode(secret.encode()).decode().rstrip('=')
            self.traces |= {secret, quote(secret, safe=''), encoded, secret[:16], secret[-16:]}

    def assertClean(self, text, where):
        # Without the secret in the message, as test results are read and shared too.
        if any(trace in text for trace in self.traces):
            self.fail(f'{where} holds a secret')

    def test_no_answer_holds_a_secret(self):
        token = bearer(settings.API_TOKEN)
        here = {'Sec-Fetch-Site': 'same-origin'}
        answers = [self.client.get(page.path, headers={'X-Vite-Dev': '1'}) for page in PAGES.values()]
        answers += [self.client.get(address, headers=token) for address in API]
        answers += [self.client.get(address) for address in (*API, '/nothing', '/api/nothing')]
        answers += [self.client.post(form, REQUEST, JSON, headers=here) for form in FORMS]
        self.query.side_effect = DatabaseError(settings.DATABASE_URL)
        with self.assertLogs('enquiries.views', 'ERROR'):
            answers += [self.client.post(FORMS[1], REQUEST, JSON, headers=here)]
        for response in answers:
            headers = '\n'.join(f'{name}: {value}' for name, value in response.items())
            self.assertClean(headers + response.content.decode(), response.request['PATH_INFO'])

    def test_an_error_page_says_nothing(self):
        self.client.raise_request_exception = False
        self.page_content.side_effect = RuntimeError(settings.DATABASE_URL)
        with self.assertLogs('django.request', 'ERROR'):
            response = self.client.get('/')
        self.assertEqual(response.status_code, 500)
        self.assertLess(len(response.content), 500)
        self.assertClean(response.content.decode(), 'The error page')

    def test_the_built_app_holds_no_secret(self):
        files = [file for file in settings.FRONTEND_DIST.rglob('*') if file.is_file()]
        for file in files:
            self.assertClean(file.read_bytes().decode(errors='replace'), file.name)

    def test_the_react_app_is_given_no_environment_values(self):
        frontend = settings.BASE_DIR.parent / 'frontend'
        self.assertIn('envDir: false', (frontend / 'vite.config.ts').read_text(encoding='utf-8'))
        for file in [frontend / 'vite.config.ts', *(frontend / 'src').rglob('*.ts*')]:
            with self.subTest(file.name):
                text = file.read_text(encoding='utf-8')
                self.assertNotRegex(text, r'process\.env|loadEnv|import\.meta\.env\.(?!DEV|PROD)')
                self.assertFalse(re.search(r'API_TOKEN|DATABASE_URL', text))
