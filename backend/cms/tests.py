import hashlib
import re
from io import StringIO
from unittest.mock import patch

from django.conf import settings
from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import SimpleTestCase, override_settings

from cms import accounts, editing, guard, urls
from cms.collections import BY_KEY, COLLECTIONS, reel_code, youtube_id

CMS = settings.BASE_DIR / 'cms'
SCHEMA = (settings.BASE_DIR / 'database' / 'schema.sql').read_text(encoding='utf-8')
ADMIN = {'id': 1, 'email': 'admin@example.com', 'name': 'Asha Rao', 'role': 'admin', 'csrf': 'form-token'}
EDITOR = {**ADMIN, 'id': 2, 'email': 'editor@example.com', 'role': 'editor'}
HERE = {'Sec-Fetch-Site': 'same-origin'}
FAST = override_settings(PASSWORD_HASHERS=['django.contrib.auth.hashers.MD5PasswordHasher'])
ARTICLE = {'_key': '5', 'id': 5, 'date': '2026-11-27', 'title': 'Midlife Women’s Plate', 'source': 'LinkedIn', 'summary': '', 'url': 'https://www.linkedin.com/posts/x', 'published': True}
ENQUIRY = {'_key': '9', 'id': 9, 'received_at': '2026-12-28T06:59:50+00:00', 'name': 'Asha', 'email': 'asha@example.com', 'organisation': '', 'role': '', 'country': '', 'enquiry_type': 'General', 'message': 'Hello', 'status': 'new', 'notes': ''}


def addresses():
    """Every page of the CMS, with a row's page for each table."""
    found = ['/admin/cms', '/admin/cms/account', '/admin/cms/users', '/admin/cms/users/new', '/admin/cms/users/1', '/admin/cms/activity']
    for c in COLLECTIONS:
        found.append(f'/admin/cms/{c.key}')
        if c.can_add:
            found.append(f'/admin/cms/{c.key}/new')
        if not c.single:
            found.append(f'/admin/cms/{c.key}/1')
    return found


class CmsTestCase(SimpleTestCase):
    """The CMS without its database, signed in as `user` (None: signed out)."""

    user = ADMIN

    def setUp(self):
        accounts._tries.clear()
        self.client.cookies['cms_session'] = 'a-token'
        self.patches = {
            'session_user': patch('cms.accounts.session_user', return_value=self.user),
            'query': patch('cms.editing.query', return_value=[]),
            'views_query': patch('cms.views.query', return_value=[]),
            'choices': patch('cms.collections.query', return_value=[]),
            'log': patch('cms.editing.log'),
            'forget': patch('cms.editing.forget'),
        }
        for name, patcher in self.patches.items():
            setattr(self, name, patcher.start())
            self.addCleanup(patcher.stop)

    def post(self, address, data=None, headers=HERE, csrf='form-token'):
        return self.client.post(address, {**(data or {}), **({'csrf': csrf} if csrf else {})}, headers=headers)


class SignedOutTests(CmsTestCase):
    user = None

    def test_every_page_asks_to_sign_in_first(self):
        for address in addresses():
            for method in ('get', 'post'):
                with self.subTest(f'{method} {address}'):
                    response = getattr(self.client, method)(address, headers=HERE)
                    self.assertEqual(response.status_code, 302)
                    self.assertTrue(response['Location'].startswith('/admin/cms/login?next='))
        self.query.assert_not_called()
        self.views_query.assert_not_called()

    def test_the_way_back_after_signing_in_stays_in_the_cms(self):
        response = self.client.get('/admin/cms/enquiries?status=new')
        self.assertEqual(response['Location'], '/admin/cms/login?next=/admin/cms/enquiries%3Fstatus%3Dnew')


@FAST
class SignInTests(CmsTestCase):
    user = None

    def sign_in(self, headers=HERE, **data):
        return self.client.post('/admin/cms/login', {'email': 'admin@example.com', 'password': 'right one', **data}, headers=headers)

    def test_signing_in_sets_a_cookie_scripts_cannot_read(self):
        with patch('cms.accounts.authenticate', return_value=ADMIN) as check, patch('cms.accounts.start_session', return_value='new-token'):
            response = self.sign_in(next='/admin/cms/reels')
        check.assert_called_once_with('admin@example.com', 'right one')
        self.assertEqual((response.status_code, response['Location']), (302, '/admin/cms/reels'))
        cookie = response.cookies['cms_session']
        self.assertEqual(cookie.value, 'new-token')
        self.assertTrue(cookie['httponly'])
        self.assertEqual((cookie['samesite'], cookie['path']), ('Lax', '/admin/cms'))
        self.log.assert_called_once_with(1, 'sign in')

    def test_a_wrong_password_gives_nothing_away(self):
        with patch('cms.accounts.authenticate', return_value=None), patch('cms.accounts.start_session') as start:
            response = self.sign_in(password='a typed secret')
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'do not match an active account')
        self.assertNotContains(response, 'a typed secret')
        self.assertNotIn('cms_session', response.cookies)
        start.assert_not_called()

    def test_other_sites_cannot_sign_in(self):
        with patch('cms.accounts.authenticate') as check:
            for headers in ({}, {'Sec-Fetch-Site': 'cross-site'}, {'Origin': 'https://evil.example'}):
                with self.subTest(headers):
                    self.assertEqual(self.sign_in(headers=headers).status_code, 403)
        check.assert_not_called()

    def test_after_signing_in_it_never_leads_to_another_site(self):
        for target in ('https://evil.example', '//evil.example', '/admin/cms//evil.example', '/', '/admin/cms\\x'):
            with self.subTest(target), patch('cms.accounts.authenticate', return_value=ADMIN), patch('cms.accounts.start_session', return_value='t'):
                self.assertEqual(self.sign_in(next=target)['Location'], '/admin/cms')

    def test_one_address_cannot_keep_guessing(self):
        with patch('cms.accounts.authenticate', return_value=None) as check:
            answers = [self.sign_in().status_code for _ in range(accounts.MAX_TRIES_PER_ADDRESS + 2)]
        self.assertEqual(answers[-1], 429)
        self.assertEqual(check.call_count, accounts.MAX_TRIES_PER_ADDRESS)


@FAST
class AccountTests(SimpleTestCase):
    """Passwords, lockouts and sessions, against a database that is only pretended."""

    def user(self, password='right one', active=True, locked=False):
        return {'id': 7, 'email': 'a@example.com', 'name': 'A', 'role': 'editor', 'active': active, 'locked': locked, 'password_hash': accounts.hash_password(password)}

    def test_the_right_password_signs_in_and_the_hash_stays_here(self):
        with patch('cms.accounts.query', return_value=[self.user()]), patch('cms.accounts.transaction') as done:
            found = accounts.authenticate(' A@Example.com ', 'right one')
        self.assertEqual(found, {'id': 7, 'email': 'a@example.com', 'name': 'A', 'role': 'editor'})
        self.assertIn('failed_logins = 0', done.call_args[0][0][0][0])

    def test_a_wrong_password_counts_towards_the_lock(self):
        with patch('cms.accounts.query', side_effect=[[self.user()], []]) as sent:
            self.assertIsNone(accounts.authenticate('a@example.com', 'wrong'))
        sql, *values = sent.call_args[0]
        self.assertIn('locked_until', sql)
        self.assertEqual(values, [7, accounts.MAX_FAILURES, accounts.LOCK_MINUTES])

    def test_locked_inactive_and_unknown_accounts_never_sign_in(self):
        for rows in ([self.user(locked=True)], [self.user(active=False)], []):
            with self.subTest(rows), patch('cms.accounts.query', return_value=rows), patch('cms.accounts.transaction') as done:
                self.assertIsNone(accounts.authenticate('a@example.com', 'right one'))
                done.assert_not_called()

    def test_only_the_tokens_hash_is_kept(self):
        with patch('cms.accounts.query', return_value=[]) as sent:
            token = accounts.start_session(7)
        stored = sent.call_args[0][1]
        self.assertGreaterEqual(len(token), 40)
        self.assertNotEqual(stored, token)
        self.assertEqual(stored, hashlib.sha256(token.encode()).hexdigest())

    def test_a_new_password_ends_the_other_sessions(self):
        with patch('cms.accounts.transaction') as done:
            accounts.set_password(7, 'a much longer phrase', keep_token='mine')
        (update, values), (end, kept) = done.call_args[0][0]
        self.assertNotEqual(values[1], 'a much longer phrase')
        self.assertIn('ended_at = now()', end)
        self.assertEqual(kept, [7, hashlib.sha256(b'mine').hexdigest()])

    def test_weak_passwords_are_turned_down(self):
        for weak in ('short1', '1234567890123', 'password123'):
            with self.subTest(weak):
                self.assertTrue(accounts.password_problems(weak))
        self.assertEqual(accounts.password_problems('olive grove at dawn'), [])


class FormTokenTests(CmsTestCase):
    def test_a_change_needs_this_sessions_token_and_this_site(self):
        address = '/admin/cms/articles/new'
        data = {'title': 'A', 'date': '2026-12-28', 'url': 'https://example.com/a'}
        with patch('cms.editing.save') as save:
            for headers, csrf in ((HERE, None), (HERE, 'another-token'), ({}, 'form-token'), ({'Sec-Fetch-Site': 'cross-site'}, 'form-token')):
                with self.subTest(headers=headers, csrf=csrf):
                    self.assertEqual(self.post(address, data, headers, csrf).status_code, 403)
            save.assert_not_called()


class EditorTests(CmsTestCase):
    user = EDITOR

    def test_only_an_admin_manages_users_and_sees_the_activity(self):
        for address in ('/admin/cms/users', '/admin/cms/users/new', '/admin/cms/users/1', '/admin/cms/activity'):
            with self.subTest(address):
                self.assertEqual(self.client.get(address).status_code, 403)
                self.assertEqual(self.post(address, {'name': 'x'}).status_code, 403)
        self.views_query.assert_not_called()

    def test_an_editor_edits_content(self):
        self.query.side_effect = lambda sql, *values: [{'r': ARTICLE}] if 'where id::text' in sql else [{'n': {}}]
        self.assertEqual(self.client.get('/admin/cms/articles/5').status_code, 200)


class PageTests(CmsTestCase):
    def test_every_page_opens_and_is_kept_nowhere(self):
        self.query.side_effect = lambda sql, *values: [{'n': 0}] if 'count(' in sql and 'json_build_object' not in sql else ([{'n': {}}] if 'json_build_object' in sql else ([{'r': {**ARTICLE, **ENQUIRY, '_key': '1'}}] if 'row_to_json' in sql else []))
        self.views_query.side_effect = lambda sql, *values: [{'id': 1, 'email': 'b@example.com', 'name': 'B', 'role': 'editor', 'active': True, 'last_login_at': None, 'created_at': None, 'locked': False}] if 'from cms_users' in sql else []
        for address in addresses():
            with self.subTest(address):
                response = self.client.get(address)
                self.assertIn(response.status_code, (200, 404))
                self.assertEqual(response['Cache-Control'], 'private, no-store')
                self.assertEqual(response['X-Robots-Tag'], 'noindex, nofollow')
                self.assertEqual(response['X-Frame-Options'], 'DENY')
                self.assertIn("frame-ancestors 'none'", response['Content-Security-Policy'])
                scripts = re.findall(r'<script[^>]*>(.*?)</script>', response.content.decode(), re.S)
                self.assertLessEqual(set(scripts), {guard.SCRIPT})
                self.assertIn(f"script-src 'sha256-{guard.SCRIPT_HASH}'", response['Content-Security-Policy'])
                self.assertNotIn('unsafe-inline', response['Content-Security-Policy'].split('script-src')[1].split(';')[0])

    def test_nothing_can_be_deleted(self):
        for method in ('delete', 'put', 'patch'):
            self.assertEqual(getattr(self.client, method)('/admin/cms/articles/5').status_code, 405)
        self.assertFalse([u for u in urls.urlpatterns if re.search(r'delete|remove', str(u.pattern))])
        for file in [f for f in CMS.rglob('*.py') if f.name != 'tests.py']:
            with self.subTest(file.name):
                self.assertNotRegex(file.read_text(encoding='utf-8'), r'(?i)\bdelete\s+from\b|\btruncate\b|\bdrop\s+(table|column)\b')


class EditingTests(CmsTestCase):
    def test_values_never_become_part_of_the_statement(self):
        self.query.return_value = [{'key': '6'}]
        title = "x'); drop table articles; --"
        response = self.post('/admin/cms/articles/new', {'title': title, 'date': '2026-12-28', 'url': 'https://example.com/a', 'published': 'on'})
        self.assertEqual((response.status_code, response['Location']), (302, '/admin/cms/articles/6?saved=1'))
        sql, *values = self.query.call_args[0]
        self.assertNotIn(title, sql)
        self.assertIn(title, values)
        self.assertIn('insert into cms_log', sql)
        self.assertEqual(values[-3:-1], ['create', 'articles'])
        self.forget.assert_called_once()

    def test_mistakes_are_named_and_nothing_is_saved(self):
        response = self.post('/admin/cms/articles/new', {'title': '', 'date': 'soon', 'url': 'not a link'})
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'This field is required.')
        self.assertContains(response, 'Enter a valid date.')
        self.assertContains(response, 'Enter a valid URL.')
        self.query.assert_not_called()

    def test_what_a_visitor_sent_cannot_be_changed(self):
        self.query.side_effect = [[{'r': ENQUIRY}], [{'key': '9'}]]
        response = self.post('/admin/cms/enquiries/9', {'name': 'Someone else', 'message': 'Changed', 'status': 'done', 'notes': 'Replied'})
        self.assertEqual(response.status_code, 302)
        sql, *values = self.query.call_args[0]
        self.assertRegex(sql, r'update enquiries set status = \$1, notes = \$2 where')
        self.assertNotIn('Someone else', values)

    def test_keys_that_other_rows_use_stay_as_they_are(self):
        series = {'_key': 'ha', 'key': 'ha', 'title': 'Human Adaptation', 'intro': 'x', 'position': 1}
        self.query.side_effect = [[{'r': series}], [{'key': 'ha'}]]
        self.post('/admin/cms/white-paper-series/ha', {'key': 'new', 'title': 'Human Adaptation Series', 'intro': 'x', 'position': '1'})
        sql = self.query.call_args[0][0]
        self.assertIn('set title = $1', sql)
        self.assertNotIn('key =', sql)

    def test_saving_what_has_not_changed_does_nothing(self):
        self.query.return_value = [{'r': ARTICLE}]
        response = self.post('/admin/cms/articles/5', {'title': ARTICLE['title'], 'date': ARTICLE['date'], 'source': 'LinkedIn', 'url': ARTICLE['url'], 'published': 'on'})
        self.assertContains(response, 'Nothing had changed')
        self.assertEqual(self.query.call_count, 1)

    def test_links_become_codes(self):
        for link in ('https://www.instagram.com/reel/DhFxgUTimUV/', 'instagram.com/drshrutipai/reel/DhFxgUTimUV/?igsh=abc', 'DhFxgUTimUV'):
            self.assertEqual(reel_code(link), 'DhFxgUTimUV')
        for link in ('https://www.youtube.com/watch?v=Ep8o_8JPGUI&t=3', 'https://youtu.be/Ep8o_8JPGUI', 'youtube.com/embed/Ep8o_8JPGUI', 'Ep8o_8JPGUI'):
            self.assertEqual(youtube_id(link), 'Ep8o_8JPGUI')
        for bad, parse in (('https://example.com', reel_code), ('a b', reel_code), ('https://www.youtube.com/', youtube_id)):
            with self.assertRaises(ValueError):
                parse(bad)


class SecretTests(CmsTestCase):
    def test_no_page_reads_or_shows_a_password_hash(self):
        selecting = [file.name for file in CMS.rglob('*.py') if re.search(r'(?is)select[^\'"]*password_hash', file.read_text(encoding='utf-8')) and file.name != 'tests.py']
        self.assertEqual(selecting, ['accounts.py'])
        self.assertNotIn('password_hash', accounts.USER_COLUMNS)

    def test_no_page_holds_a_server_secret(self):
        self.client.cookies.clear()
        with patch('cms.accounts.session_user', return_value=None):
            pages = [self.client.get('/admin/cms/login'), self.client.get('/admin/cms')]
        for response in pages:
            text = response.content.decode() + '\n'.join(f'{k}: {v}' for k, v in response.items())
            for secret in (settings.API_TOKEN, settings.DATABASE_URL):
                self.assertNotIn(secret, text)


class CoverageTests(SimpleTestCase):
    def test_every_table_of_the_site_can_be_edited(self):
        tables = set(re.findall(r'create table if not exists (\w+)', SCHEMA))
        own = {'cms_users', 'cms_sessions', 'cms_log'}
        self.assertEqual(tables - own, {c.table for c in COLLECTIONS})

    def test_every_field_is_a_column_of_its_table(self):
        for c in COLLECTIONS:
            block = re.search(rf'create table if not exists {c.table} \((.*?)\n\);', SCHEMA, re.S).group(1)
            columns = set(re.findall(r'^\s+(\w+) ', block, re.M))
            alters = set(re.findall(rf'alter table {c.table} add column if not exists (\w+)', SCHEMA))
            with self.subTest(c.key):
                self.assertLessEqual({f.name for f in c.fields} | {c.pk}, columns | alters)
                self.assertLessEqual(set(c.columns), {f.name for f in c.fields})
        self.assertEqual(len(BY_KEY), len(COLLECTIONS))


@FAST
class CommandTests(SimpleTestCase):
    def test_the_first_admin_is_made_with_a_hashed_password(self):
        with patch('cms.management.commands.create_cms_user.query', side_effect=[[], []]) as sent, patch('cms.management.commands.create_cms_user.getpass', return_value='olive grove at dawn'):
            call_command('create_cms_user', email='Owner@Example.com', name='Owner', stdout=StringIO())
        sql, email, name, role, stored = sent.call_args[0]
        self.assertEqual((email, name, role), ('owner@example.com', 'Owner', 'admin'))
        self.assertNotEqual(stored, 'olive grove at dawn')
        self.assertTrue(stored.startswith('md5$'))

    def test_it_turns_down_weak_passwords_and_taken_emails(self):
        with patch('cms.management.commands.create_cms_user.query', return_value=[]), patch('cms.management.commands.create_cms_user.getpass', return_value='short'):
            with self.assertRaises(CommandError):
                call_command('create_cms_user', email='a@example.com', name='A')
        with patch('cms.management.commands.create_cms_user.query', return_value=[{'id': 1}]):
            with self.assertRaises(CommandError):
                call_command('create_cms_user', email='a@example.com', name='A')
