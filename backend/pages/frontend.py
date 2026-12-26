"""The React app's files, as the page has to load them."""

import json

from django.conf import settings
from django.core.exceptions import ImproperlyConfigured

ENTRY = 'src/main.tsx'


def through_vite(request):
    """Whether the page was asked for through Vite's development server, which adds this header."""
    return settings.DEVELOPMENT and 'X-Vite-Dev' in request.headers


def built_files():
    """The script to start, the scripts it will import and the stylesheets, from the last build."""
    manifest_file = settings.FRONTEND_DIST / '.vite' / 'manifest.json'
    try:
        manifest = json.loads(manifest_file.read_text(encoding='utf-8'))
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
