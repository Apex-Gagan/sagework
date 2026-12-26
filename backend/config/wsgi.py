"""Where a live server, such as Vercel, starts the site."""

import os
import sys
from pathlib import Path

from django.core.wsgi import get_wsgi_application

# Vercel starts it from the top of the project; the site's own modules are found from backend/.
BACKEND = str(Path(__file__).resolve().parent.parent)
if BACKEND not in sys.path:
    sys.path.insert(0, BACKEND)

# A live server is never a developer's computer, even if DEBUG was set there by mistake. This comes
# before the settings are read. `manage.py runserver` reads them first, so it is not affected.
os.environ['DEBUG'] = '0'
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

application = get_wsgi_application()
