from unittest.mock import patch

from django.conf import settings
from django.test import SimpleTestCase

from database.neon import DatabaseError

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
