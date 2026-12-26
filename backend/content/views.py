from django.http import JsonResponse
from django.views.decorators.http import require_safe

from api.access import token_required

from .store import site_content


@token_required
@require_safe
def content(request):
    """All the published content. The site's own pages already carry it (see pages.views.page)."""
    return JsonResponse(site_content())
