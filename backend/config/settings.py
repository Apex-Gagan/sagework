"""
Settings for the Sagework site. What differs between machines comes from the .env file at the top of
the project, or from the hosting project's own environment variables; .env.example lists them.

The data lives in Neon and is reached with plain SQL (see database/neon.py), so Django's ORM, and
with it the admin, sessions and logins, are not part of this project. The CMS at /admin/cms has its
own sign-in and users, in Neon too (see cms/).
"""

import os
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured
from django.core.management.utils import get_random_secret_key
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR.parent / '.env')


def required(name):
    value = os.environ.get(name, '').strip()
    if not value:
        raise ImproperlyConfigured(f'{name} is not set. Add it to .env (see .env.example).')
    return value


# Whether this is a developer's own computer: DEBUG=1 in .env. Always false on a live server, whatever
# is set there; see wsgi.py.
DEVELOPMENT = os.environ.get('DEBUG', '').strip().lower() in ('1', 'true')
# Off even there: Django's error page for developers shows the settings and the variables in use, the
# database password among them. Errors are written to the terminal instead.
DEBUG = False
# Nothing here is signed for longer than the process lives.
SECRET_KEY = get_random_secret_key()
# No address is ever built from the Host header, so there is nothing for a false one to poison.
ALLOWED_HOSTS = ['*']

DATABASE_URL = required('DATABASE_URL')
# The API answers only those who send it. It never goes to a browser: see api/access.py.
API_TOKEN = required('API_TOKEN')
if len(API_TOKEN) < 32:
    raise ImproperlyConfigured('API_TOKEN is too easy to guess: make it at least 32 characters long.')
# The Cloudflare R2 bucket with every photo and video.
MEDIA_BASE_URL = required('VITE_MEDIA_BASE_URL').rstrip('/')

# Email: each form a visitor sends is also emailed to the team (enquiries/notify.py), from FROM_EMAIL
# to TO_EMAIL, through the Google Workspace account's SMTP with an app password. Without all three, no
# email is sent and the forms work as before. The password stays on the server, like API_TOKEN.
EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = os.environ.get('EMAIL_HOST', '').strip() or 'smtp.gmail.com'
EMAIL_PORT = int(os.environ.get('EMAIL_PORT', '').strip() or 587)
# 465 speaks TLS from the start; 587 starts plain and must switch to TLS before anything is sent.
EMAIL_USE_SSL = EMAIL_PORT == 465
EMAIL_USE_TLS = not EMAIL_USE_SSL
EMAIL_HOST_USER = os.environ.get('FROM_EMAIL', '').strip()
# Google shows app passwords in groups of four; the spaces are not part of them.
EMAIL_HOST_PASSWORD = os.environ.get('APP_PASSWORD', '').replace(' ', '').strip()
# A visitor waits for the email to go: never longer than this, in seconds.
EMAIL_TIMEOUT = 10
DEFAULT_FROM_EMAIL = f'Sagework website <{EMAIL_HOST_USER}>' if EMAIL_HOST_USER else 'webmaster@localhost'
NOTIFY_TO = os.environ.get('TO_EMAIL', '').strip()

# The built React app: `npm run build` in frontend/ puts it here.
FRONTEND_DIST = BASE_DIR / 'dist'

INSTALLED_APPS = [
    # Has WhiteNoise serve the files in development too, as on a live server.
    'whitenoise.runserver_nostatic',
    'django.contrib.staticfiles',
    'database',
    'pages',
    'enquiries',
    'cms',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'django.middleware.gzip.GZipMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'config.urls'
WSGI_APPLICATION = 'config.wsgi.application'

# The site's addresses have no slash at the end; pages.views takes care of the ones that do.
APPEND_SLASH = False

TEMPLATES = [
    {'BACKEND': 'django.template.backends.django.DjangoTemplates', 'APP_DIRS': True},
]

LANGUAGE_CODE = 'en-gb'
USE_TZ = True

STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'
STATICFILES_DIRS = [FRONTEND_DIST] if FRONTEND_DIST.exists() else []


# On a developer's computer, serve each new build without a restart.
WHITENOISE_AUTOREFRESH = WHITENOISE_USE_FINDERS = DEVELOPMENT


def WHITENOISE_IMMUTABLE_FILE_TEST(path, url):
    """Vite puts a hash of its contents in each file's name, so browsers can keep them for good."""
    return url.startswith('/static/assets/')


# What browsers do by default. Django's stricter default hides the site from the YouTube and
# Instagram players it embeds.
SECURE_REFERRER_POLICY = 'strict-origin-when-cross-origin'

LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'handlers': {'console': {'class': 'logging.StreamHandler'}},
    'root': {'handlers': ['console'], 'level': 'WARNING'},
    # Without Django's own handlers, which are silent when DEBUG is off.
    'loggers': {'django': {'handlers': [], 'level': 'INFO', 'propagate': True}},
}
