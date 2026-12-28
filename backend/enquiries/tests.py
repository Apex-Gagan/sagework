from smtplib import SMTPAuthenticationError
from unittest.mock import patch

from django.conf import settings
from django.core import mail
from django.test import SimpleTestCase, override_settings

from database.neon import DatabaseError

from . import notify
from .forms import EMPTY, NOT_AN_EMAIL

ENQUIRY = {
    'name': 'Asha Rao',
    'email': 'asha@example.com',
    'organisation': '',
    'role': '',
    'country': '',
    'enquiry_type': 'Research',
    'message': 'Hello',
    'consent': True,
}
REQUEST = {
    'article': 'The Human Adaptation Gap',
    'name': 'Asha Rao',
    'company': 'Example Ltd',
    'email': 'asha@example.com',
    'mobile': '',
}


class FormTests(SimpleTestCase):
    def setUp(self):
        patcher = patch('enquiries.views.query')
        self.query = patcher.start()
        self.addCleanup(patcher.stop)
        notify._sent.clear()

    def post(self, form, values, content_type='application/json'):
        return self.client.post(
            f'/api/{form}',
            values,
            content_type=content_type,
            headers={'Authorization': f'Bearer {settings.API_TOKEN}'},
        )

    def test_an_enquiry_is_kept_without_its_consent_box(self):
        self.assertEqual(self.post('enquiries', ENQUIRY).status_code, 201)
        sql, *values = self.query.call_args.args
        self.assertEqual(
            sql,
            'insert into enquiries (name, email, organisation, role, country, enquiry_type, message)'
            ' values ($1, $2, $3, $4, $5, $6, $7)',
        )
        self.assertEqual(values, [ENQUIRY[name] for name in list(ENQUIRY)[:-1]])

    def test_a_request_is_kept(self):
        self.assertEqual(self.post('article-requests', REQUEST).status_code, 201)
        self.assertEqual(list(self.query.call_args.args[1:]), list(REQUEST.values()))

    def test_mistakes_are_named_and_nothing_is_kept(self):
        response = self.post('enquiries', {'email': 'nope', 'message': '   '})
        self.assertEqual(response.status_code, 400)
        self.assertEqual(
            response.json()['errors'],
            {
                'name': EMPTY,
                'email': NOT_AN_EMAIL,
                'enquiry_type': EMPTY,
                'message': EMPTY,
                'consent': EMPTY,
            },
        )
        too_long = self.post('enquiries', {**ENQUIRY, 'message': 'a' * 10_001})
        self.assertEqual(list(too_long.json()['errors']), ['message'])
        self.query.assert_not_called()

    def test_values_never_become_part_of_the_statement(self):
        self.post('enquiries', {**ENQUIRY, 'name': "x'); drop table enquiries;--"})
        sql, name, *_ = self.query.call_args.args
        self.assertNotIn('drop', sql)
        self.assertEqual(name, "x'); drop table enquiries;--")

    def test_only_json_objects_are_taken(self):
        self.assertEqual(self.post('enquiries', 'name=x', 'text/plain').status_code, 415)
        self.assertEqual(self.post('enquiries', '[1]').status_code, 400)
        self.assertEqual(self.post('enquiries', '{oops').status_code, 400)
        self.query.assert_not_called()

    def test_it_says_so_when_nothing_could_be_kept(self):
        self.query.side_effect = DatabaseError('away')
        with self.assertLogs('enquiries.views', 'ERROR'):
            self.assertEqual(self.post('enquiries', ENQUIRY).status_code, 503)


TEAM = 'team@example.com'
MAIL = override_settings(
    EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend',
    EMAIL_HOST_USER='websupport@example.com',
    EMAIL_HOST_PASSWORD='an-app-password',
    DEFAULT_FROM_EMAIL='Sagework website <websupport@example.com>',
    NOTIFY_TO=TEAM,
)


@MAIL
class EmailTests(FormTests.__base__):
    """Each form kept is emailed to the team, and only to the team. Nothing is really sent."""

    def setUp(self):
        patcher = patch('enquiries.views.query')
        self.query = patcher.start()
        self.addCleanup(patcher.stop)
        notify._sent.clear()

    post = FormTests.post

    def html(self, message):
        return next(content for content, kind in message.alternatives if kind == 'text/html')

    def test_an_enquiry_goes_to_the_team_with_the_visitor_to_reply_to(self):
        self.assertEqual(self.post('enquiries', ENQUIRY).status_code, 201)
        [message] = mail.outbox
        self.assertEqual(message.to, [TEAM])
        self.assertEqual((message.cc, message.bcc), ([], []))
        self.assertEqual(message.from_email, 'Sagework website <websupport@example.com>')
        self.assertEqual(message.reply_to, ['asha@example.com'])
        self.assertEqual(message.subject, 'Enquiry from Asha Rao: Research')
        self.assertIn('Hello', message.body)
        self.assertIn('Contact enquiry', self.html(message))

    def test_a_full_paper_request_goes_to_the_team(self):
        self.assertEqual(self.post('article-requests', REQUEST).status_code, 201)
        [message] = mail.outbox
        self.assertEqual(message.subject, 'Full paper request: The Human Adaptation Gap (Asha Rao)')
        self.assertIn('Example Ltd', self.html(message))

    def test_the_logo_travels_inside_the_email(self):
        with patch('enquiries.notify._logo', return_value=b'\x89PNG logo'):
            self.post('enquiries', ENQUIRY)
        [message] = mail.outbox
        self.assertIn('src="cid:sagework-logo"', self.html(message))
        self.assertIn('Content-ID: <sagework-logo>', message.message().as_string())

    def test_what_a_visitor_types_cannot_add_headers_or_markup(self):
        sneaky = {**ENQUIRY, 'name': 'Asha\r\nBcc: everyone@example.com', 'message': '<script>alert(1)</script><a href="x">y</a>'}
        self.assertEqual(self.post('enquiries', sneaky).status_code, 201)
        [message] = mail.outbox
        self.assertNotIn('\n', message.subject)
        headers, body = message.message().as_string().split('\n\n', 1)
        self.assertNotIn('\nBcc:', headers)
        self.assertNotIn('\nBcc:', message.body)
        self.assertEqual(message.recipients(), [TEAM])
        self.assertNotIn('<script>', self.html(message))
        self.assertIn('&lt;script&gt;', self.html(message))

    def test_nothing_is_emailed_when_nothing_was_kept(self):
        self.query.side_effect = DatabaseError('away')
        with self.assertLogs('enquiries.views', 'ERROR'):
            self.post('enquiries', ENQUIRY)
        self.assertEqual(mail.outbox, [])

    def test_a_failed_email_keeps_the_form_and_says_little(self):
        failure = SMTPAuthenticationError(535, b'Username and Password not accepted')
        with patch('django.core.mail.EmailMultiAlternatives.send', side_effect=failure):
            with self.assertLogs('enquiries.notify', 'ERROR') as logged:
                self.assertEqual(self.post('enquiries', ENQUIRY).status_code, 201)
        self.query.assert_called_once()
        self.assertEqual(logged.output, ['ERROR:enquiries.notify:A form was kept but could not be emailed: SMTPAuthenticationError 535'])

    def test_one_address_cannot_fill_the_inbox(self):
        with self.assertLogs('enquiries.notify', 'WARNING'):
            answers = [self.post('enquiries', ENQUIRY).status_code for _ in range(notify.PER_ADDRESS + 2)]
        self.assertEqual(set(answers), {201})
        self.assertEqual(len(mail.outbox), notify.PER_ADDRESS)

    @override_settings(NOTIFY_TO='')
    def test_without_the_settings_forms_still_work(self):
        with self.assertLogs('enquiries.notify', 'WARNING'):
            self.assertEqual(self.post('enquiries', ENQUIRY).status_code, 201)
        self.assertEqual(mail.outbox, [])
