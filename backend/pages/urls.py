from django.templatetags.static import static
from django.urls import path, re_path
from django.views.generic import RedirectView

from . import views
from .site import GOOGLE_VERIFICATION, PAGES

urlpatterns = [
    *(path(page.path[1:], views.page, {'name': name}, name=name) for name, page in PAGES.items()),
    # Some programs ask for the icon here without looking at the page.
    path('favicon.ico', RedirectView.as_view(url=static('favicon.ico'))),
    path('sitemap.xml', views.sitemap),
    path('robots.txt', views.robots),
    path(GOOGLE_VERIFICATION, views.google_verification),
    re_path(r'^(?P<path>.*)$', views.elsewhere),
]
