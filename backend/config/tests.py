import os
import subprocess
import sys

from django.conf import settings
from django.test import SimpleTestCase

BACKEND = settings.BASE_DIR
PRINT = 'from django.conf import settings; print(settings.DEBUG, settings.DEVELOPMENT)'


class StartTests(SimpleTestCase):
    """Django started in a process of its own, as it is on a live server and on a computer."""

    def settings_of(self, start, debug, folder=BACKEND):
        """DEBUG and DEVELOPMENT, once `start` has run in `folder`."""
        packages = [path for path in sys.path if path and path != str(BACKEND)]
        done = subprocess.run(
            [sys.executable, '-c', f'{start}; {PRINT}'],
            cwd=folder,
            env={
                **os.environ,
                'DEBUG': debug,
                'DJANGO_SETTINGS_MODULE': 'config.settings',
                'PYTHONPATH': os.pathsep.join(packages),
            },
            capture_output=True,
            text=True,
        )
        self.assertEqual(done.returncode, 0, done.stderr[-500:])
        return done.stdout.split()

    def test_debug_is_off_on_a_live_server_whatever_is_set_there(self):
        for debug in ('1', 'true', 'True', '0', ''):
            with self.subTest(debug):
                self.assertEqual(self.settings_of('import config.wsgi', debug), ['False', 'False'])

    def test_a_live_server_can_start_it_from_the_top_folder(self):
        # As Vercel does.
        start = 'import backend.config.wsgi'
        self.assertEqual(self.settings_of(start, '1', BACKEND.parent), ['False', 'False'])

    def test_a_developers_computer_shows_no_error_details_either(self):
        self.assertEqual(self.settings_of('import django; django.setup()', '1'), ['False', 'True'])
