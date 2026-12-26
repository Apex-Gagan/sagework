from django.urls import include, path

from api.access import for_browsers
from content.views import content
from enquiries.views import article_request, enquiry

urlpatterns = [
    # The API. Each of these views asks for API_TOKEN.
    path('api/content', content),
    path('api/enquiries', enquiry),
    path('api/article-requests', article_request),
    # Where the site's forms are posted.
    path('forms/enquiries', for_browsers(enquiry)),
    path('forms/article-requests', for_browsers(article_request)),
    # Last, as it answers every other address.
    path('', include('pages.urls')),
]
