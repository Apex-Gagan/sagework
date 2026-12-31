from django.conf import settings
from django.http import Http404, HttpResponse
from django.shortcuts import redirect, render
from django.templatetags.static import static
from django.utils.cache import patch_cache_control
from django.views.decorators.http import require_safe

from content.store import site_content

from .frontend import built_files, through_vite
from .site import GOOGLE_TAG, GOOGLE_VERIFICATION, PAGES, addresses, released, resolve


def whole(request, path):
    """An address with the site's name in front, for shared links and search engines. Vercel passes
    requests on over http, though it serves https."""
    return f'{"http" if settings.DEVELOPMENT else "https"}://{request.get_host()}{path}'


@require_safe
def page(request, name):
    """A page of the site: the React app, with all the content it shows."""
    content = site_content()
    show_pending = content['settings']['showPending']
    if not released(name, show_pending):
        return redirect('/')
    response = render(
        request,
        'pages/site.html',
        {
            # Only the live site: the team's own work on it is not counted as visits.
            'google_tag': '' if settings.DEVELOPMENT else GOOGLE_TAG,
            'title': PAGES[name].title,
            'description': PAGES[name].description,
            'address': whole(request, PAGES[name].path),
            'share_image': whole(request, static('share.png')),
            'media_base_url': settings.MEDIA_BASE_URL,
            'built': None if through_vite(request) else built_files(),
            'data': {
                'addresses': addresses(show_pending),
                'content': content,
                'mediaBaseUrl': settings.MEDIA_BASE_URL,
            },
        },
    )
    # The same for everyone: a CDN in front can keep it for a minute, and longer while it asks for
    # the next one. Browsers always ask.
    patch_cache_control(
        response, public=True, max_age=0, s_maxage=60, stale_while_revalidate=86400
    )
    return response


@require_safe
def sitemap(request):
    """The pages, for search engines. Ones without approved content yet are left out."""
    pages = ''.join(
        f'<url><loc>{whole(request, page.path)}</loc></url>' for page in PAGES.values() if not page.pending
    )
    return HttpResponse(
        '<?xml version="1.0" encoding="UTF-8"?>'
        f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{pages}</urlset>',
        content_type='application/xml',
    )


@require_safe
def robots(request):
    """Search engines may read the whole site, and find the sitemap here. The CMS is not named: its own
    answers already keep it out of search results."""
    return HttpResponse(
        f'User-agent: *\nAllow: /\n\nSitemap: {whole(request, "/sitemap.xml")}\n',
        content_type='text/plain; charset=utf-8',
    )


@require_safe
def google_verification(request):
    """The file Google gave for Search Console, with exactly what it holds."""
    return HttpResponse(f'google-site-verification: {GOOGLE_VERIFICATION}')


@require_safe
def elsewhere(request, path):
    """
    Any other address. One from the earlier site, a section written as /page/section and a page with
    a slash at the end all lead to their place now; the rest lead home. Files, the API, the
    forms and the CMS are not pages: what is missing there is missing.
    """
    parts = [part for part in path.split('/') if part]
    if path.startswith(('api/', 'forms/', 'static/', 'admin/')) or (parts and '.' in parts[-1]):
        raise Http404
    page_name, section = (*parts, '', '')[:2]
    target = resolve(page_name, section, site_content()['settings']['showPending'])
    if not target:
        return redirect('/')
    to, section = target
    query = request.META.get('QUERY_STRING')
    return redirect(
        PAGES[to].path + (f'?{query}' if query else '') + (f'#{section}' if section else ''),
        permanent=True,
    )
