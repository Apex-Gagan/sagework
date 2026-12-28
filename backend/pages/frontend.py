"""The React app's files, as the page has to load them."""

import json

from django.conf import settings
from django.core.exceptions import ImproperlyConfigured

ENTRY = 'src/main.tsx'


def through_vite(request):
    """Whether the page was asked for through Vite's development server, which adds this header."""
    return settings.DEVELOPMENT and 'X-Vite-Dev' in request.headers


def _manifest():
    """What the last build made of each file of the app."""
    manifest_file = settings.FRONTEND_DIST / '.vite' / 'manifest.json'
    return json.loads(manifest_file.read_text(encoding='utf-8'))


def built_asset(source):
    """Where the last build put one of the app's files, such as src/assets/brand-logo.png; None if
    there is no build yet."""
    try:
        return f'{settings.STATIC_URL}{_manifest()[source]["file"]}'
    except (FileNotFoundError, KeyError):
        return None


def built_path(source):
    """The file the last build made of one of the app's files, on this server's disk; None if there
    is no build yet."""
    try:
        return settings.FRONTEND_DIST / _manifest()[source]['file']
    except (FileNotFoundError, KeyError):
        return None


def built_files():
    """The script to start, the scripts it will import and the stylesheets, from the last build."""
    try:
        manifest = _manifest()
    except FileNotFoundError as error:
        raise ImproperlyConfigured(
            'The React app has not been built. Run `npm run build` in frontend/, or open the site '
            'through Vite: `npm run dev`, then http://localhost:5173.'
        ) from error
    entry = manifest[ENTRY]
    return {
        'script': entry['file'],
        'imports': [manifest[name]['file'] for name in entry.get('imports', [])],
        'styles': entry.get('css', []),
    }
