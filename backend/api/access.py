"""
Who may use the API: whoever sends API_TOKEN, and nobody else.

The token never leaves the server. A browser cannot keep a secret, so the site's pages do not hold
the token: Django puts the content in the page itself (pages.views.page), and a form is posted to
/forms/…, where the server adds the token and passes the form on to the API.
"""

from functools import wraps
from secrets import compare_digest
from urllib.parse import urlsplit

from django.conf import settings
from django.http import JsonResponse


def token_required(view):
    """Answers only a request with the header `Authorization: Bearer <API_TOKEN>`."""

    @wraps(view)
    def checked(request):
        # Takes as long for a wrong token as for an almost right one, so timing gives nothing away.
        sent = request.META.get('HTTP_AUTHORIZATION', '').encode()
        if compare_digest(sent, _authorization().encode()):
            response = view(request)
        else:
            response = JsonResponse({'errors': {}}, status=401)
            response['WWW-Authenticate'] = 'Bearer'
        # What one caller was allowed to see must not be kept for the next.
        response['Cache-Control'] = 'private, no-store'
        return response

    return checked


def for_browsers(view):
    """The way to an API view for the site's own pages: the server adds the token to the request."""

    @wraps(view)
    def passed_on(request):
        if not from_this_site(request):
            return JsonResponse({'errors': {}}, status=403)
        request.META['HTTP_AUTHORIZATION'] = _authorization()
        return view(request)

    return passed_on


def client_address(request):
    """The visitor's address, as the host in front (Vercel) gives it, for counting their tries."""
    forwarded = request.META.get('HTTP_X_FORWARDED_FOR', '')
    return forwarded.split(',')[0].strip() or request.META.get('REMOTE_ADDR', '')


def _authorization():
    return f'Bearer {settings.API_TOKEN}'


def from_this_site(request):
    """Whether a page of this site sent it. Browsers say so themselves; pages cannot change it."""
    sent_by = request.META.get('HTTP_SEC_FETCH_SITE')
    if sent_by:
        return sent_by == 'same-origin'
    # Older browsers name only the page's own address.
    origin = request.META.get('HTTP_ORIGIN')
    return bool(origin) and urlsplit(origin).netloc == request.get_host()
