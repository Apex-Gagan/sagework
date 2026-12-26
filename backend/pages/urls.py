from django.urls import path, re_path

from . import views
from .site import PAGES

urlpatterns = [
    *(path(page.path[1:], views.page, {'name': name}, name=name) for name, page in PAGES.items()),
    re_path(r'^(?P<path>.*)$', views.elsewhere),
]
