import json
import logging

from django.http import JsonResponse
from django.views.decorators.http import require_POST

from api.access import client_address, token_required
from database.neon import DatabaseError, query

from .forms import ArticleRequestForm, EnquiryForm
from .notify import notify

logger = logging.getLogger(__name__)


def receive(form_class):
    """
    Keeps a form sent as JSON in the database, or answers with what is wrong with each field. Only
    JSON is accepted, which a page of another site cannot send here from a visitor's browser.
    """

    @token_required
    @require_POST
    def view(request):
        if request.content_type != 'application/json':
            return JsonResponse({'errors': {}}, status=415)
        try:
            sent = json.loads(request.body)
        except ValueError:
            sent = None
        if not isinstance(sent, dict):
            return JsonResponse({'errors': {}}, status=400)
        form = form_class(sent)
        if not form.is_valid():
            errors = {field: messages[0] for field, messages in form.errors.items()}
            return JsonResponse({'errors': errors}, status=400)
        sql, values = form.insert()
        try:
            query(sql, *values)
        except DatabaseError:
            logger.exception('A form could not be saved.')
            return JsonResponse({'errors': {}}, status=503)
        # Only once it is kept; whether the email goes does not change the answer.
        notify(form.table, form.cleaned_data, client_address(request))
        return JsonResponse({}, status=201)

    return view


enquiry = receive(EnquiryForm)
article_request = receive(ArticleRequestForm)
