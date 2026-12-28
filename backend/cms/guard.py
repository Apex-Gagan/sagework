"""Every page of the CMS goes through cms_view: signed in, sent from the CMS itself, allowed."""

import base64
import hashlib
import logging
from functools import wraps
from secrets import compare_digest
from urllib.parse import quote

from django.http import Http404, HttpResponseNotAllowed
from django.shortcuts import redirect, render

from api.access import from_this_site
from database.neon import DatabaseError
from pages.frontend import built_asset

from . import accounts
from .collections import NAVIGATION

logger = logging.getLogger(__name__)

HOME = '/admin/cms'
LOGIN = '/admin/cms/login'

# The CMS's only script, the same on every page: a form, once sent, cannot be sent again before its
# answer comes, and its button shows that it is on its way. Back from another page, it can be sent again.
SCRIPT = (
    "addEventListener('submit',function(e){var f=e.target;if(f.dataset.sending){e.preventDefault();return}"
    "f.dataset.sending='1';var b=f.querySelector('button[type=submit],button:not([type])');"
    "if(b){b.classList.add('busy');b.setAttribute('aria-busy','true')}});"
    "addEventListener('pageshow',function(){document.querySelectorAll('form').forEach(function(f){"
    "delete f.dataset.sending});document.querySelectorAll('.busy').forEach(function(b){"
    "b.classList.remove('busy');b.removeAttribute('aria-busy')})});"
)
SCRIPT_HASH = base64.b64encode(hashlib.sha256(SCRIPT.encode()).digest()).decode()

# No script but that one, allowed by its hash; nothing from elsewhere; no other site may show the
# CMS in a frame.
POLICY = (
    f"default-src 'none'; script-src 'sha256-{SCRIPT_HASH}'; style-src 'unsafe-inline'; "
    "img-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"
)


def harden(response):
    """What every answer of the CMS carries: kept nowhere, indexed nowhere, framed nowhere."""
    response['Cache-Control'] = 'private, no-store'
    response['X-Robots-Tag'] = 'noindex, nofollow'
    response['X-Frame-Options'] = 'DENY'
    response['Content-Security-Policy'] = POLICY
    response['Referrer-Policy'] = 'same-origin'
    return response


def page(request, template, context=None, status=200):
    """A page of the CMS, with the menu and the signed-in user."""
    user = getattr(request, 'cms_user', None)
    return render(
        request,
        template,
        {
            'user': user,
            'csrf': user['csrf'] if user else '',
            'navigation': NAVIGATION,
            # the site's own logo, as the last build named it
            'logo': built_asset('src/assets/brand-logo.png'),
            'script': SCRIPT,
            **(context or {}),
        },
        status=status,
    )


def refused(request, message, status=403):
    return page(request, 'cms/refused.html', {'message': message}, status=status)


def same_site(request):
    return from_this_site(request)


def cms_view(admin=False):
    """
    Lets a signed-in user in: an admin only, with admin=True. A form sent here must come from a page
    of the CMS and carry the session's own token.
    """

    def wrap(view):
        @wraps(view)
        def checked(request, *args, **kwargs):
            if request.method not in ('GET', 'HEAD', 'POST'):
                return harden(HttpResponseNotAllowed(['GET', 'POST']))
            try:
                token = request.COOKIES.get(accounts.COOKIE)
                user = accounts.session_user(token)
                if user is None:
                    target = request.get_full_path() if request.method == 'GET' else HOME
                    return harden(redirect(f'{LOGIN}?next={quote(target, safe="/")}'))
                request.cms_user, request.cms_token = user, token
                if request.method == 'POST':
                    sent = request.POST.get('csrf', '').encode()
                    if not (same_site(request) and compare_digest(sent, user['csrf'].encode())):
                        return harden(refused(request, 'This form has expired. Open the page again.'))
                if admin and user['role'] != 'admin':
                    return harden(refused(request, 'Only an admin can open this page.'))
                return harden(view(request, *args, **kwargs))
            except Http404:
                return harden(refused(request, 'There is nothing at this address.', 404))
            except DatabaseError:
                logger.exception('The CMS could not reach the database.')
                return harden(
                    refused(request, 'The database cannot be reached just now. Try again soon.', 503)
                )

        return checked

    return wrap
