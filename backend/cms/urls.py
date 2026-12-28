from django.urls import path
from django.views.generic import RedirectView

from . import views

# Under /admin/cms/ (config.urls); /admin/cms itself is the dashboard.
urlpatterns = [
    path('', RedirectView.as_view(url='/admin/cms')),
    path('login', views.login),
    path('logout', views.logout),
    path('account', views.account),
    path('users', views.users),
    path('users/new', views.user_new),
    path('users/<int:user_id>', views.user_edit),
    path('activity', views.activity),
    path('<slug:key>', views.listing),
    path('<slug:key>/new', views.new),
    path('<slug:key>/<path:item>', views.edit_view),
]
