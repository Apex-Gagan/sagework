"""
Emails the team each form a visitor sends, once it is kept in the database: from FROM_EMAIL to
TO_EMAIL, never to an address a visitor typed, so the forms cannot be used to send mail to others.
Replying answers the visitor, whose address goes in Reply-To.

Sending never decides whether a form is kept. When it fails, the visitor is told the form was sent all
the same (it is in the CMS), and only the kind of failure is logged: never the form, the address or
anything from .env.
"""

import logging
import time
from collections import defaultdict, deque
from datetime import datetime, timedelta, timezone
from email.mime.image import MIMEImage

from django.conf import settings
from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string

from pages.frontend import built_path

logger = logging.getLogger(__name__)

# The team reads times as they are in India.
IST = timezone(timedelta(hours=5, minutes=30))
# At most this many emails from one address, and in all, within WINDOW seconds; forms past that are
# kept but not emailed, so that a script cannot fill the inbox.
WINDOW = 10 * 60
PER_ADDRESS = 5
OVERALL = 60
LOGO_ID = 'sagework-logo'

_sent = defaultdict(deque)


def enabled():
    return bool(settings.EMAIL_HOST_USER and settings.EMAIL_HOST_PASSWORD and settings.NOTIFY_TO)


def one_line(text, limit=120):
    """On one line and no longer than `limit`: a value that can go in a subject."""
    text = ' '.join(str(text or '').split())
    return text if len(text) <= limit else text[: limit - 1].rstrip() + '…'


def too_many(address):
    """Whether another email now would be one too many. Counts this one if not."""
    now = time.monotonic()
    for key, limit in ((f'from {address}', PER_ADDRESS), ('all', OVERALL)):
        sent = _sent[key]
        while sent and now - sent[0] > WINDOW:
            sent.popleft()
        if len(sent) >= limit:
            return True
    for key in (f'from {address}', 'all'):
        _sent[key].append(now)
    return False


def _logo():
    """The site's logo, as the last build made it, to go inside the email; None without a build."""
    path = built_path('src/assets/brand-logo.png')
    try:
        return path.read_bytes() if path else None
    except OSError:
        return None


def _first_name(name):
    return one_line(name, 60).split(' ')[0] or 'them'


def _enquiry(data):
    name, kind = one_line(data['name'], 80), one_line(data['enquiry_type'], 60)
    return {
        'kind': 'Contact enquiry',
        'subject': f'Enquiry from {name}: {kind}',
        'heading': f'{name} sent an enquiry',
        'rows': [
            ('Name', data['name'], ''),
            ('Email', data['email'], f'mailto:{data["email"]}'),
            ('Organisation', data.get('organisation', ''), ''),
            ('Role', data.get('role', ''), ''),
            ('Country', data.get('country', ''), ''),
            ('Enquiry type', data['enquiry_type'], ''),
        ],
        'message': data['message'],
        'follow_up': (
            f'Reply to this email to answer {_first_name(data["name"])} directly. The enquiry is also '
            'kept in the CMS, under Contact enquiries.'
        ),
    }


def _article_request(data):
    name, article = one_line(data['name'], 80), one_line(data['article'], 90)
    return {
        'kind': 'Full paper request',
        'subject': f'Full paper request: {article} ({name})',
        'heading': f'{name} asked for the full paper',
        'rows': [
            ('White paper', data['article'], ''),
            ('Name', data['name'], ''),
            ('Company', data['company'], ''),
            ('Email', data['email'], f'mailto:{data["email"]}'),
            ('Mobile', data.get('mobile', ''), ''),
        ],
        'message': '',
        'follow_up': (
            f'Reply to this email to send {_first_name(data["name"])} the full paper. The request is '
            'also kept in the CMS, under Full paper requests.'
        ),
    }


BUILDERS = {'enquiries': _enquiry, 'article_requests': _article_request}


def notify(table, data, address):
    """Emails the team a form just kept in `table`. True if it went; a failure is logged, not raised."""
    if not enabled():
        logger.warning('A form was kept but not emailed: FROM_EMAIL, APP_PASSWORD or TO_EMAIL is not set.')
        return False
    if too_many(address):
        logger.warning('A form was kept but not emailed: too many forms lately.')
        return False
    context = BUILDERS[table](data)
    # every field on its own line, whatever was typed into it; only the message keeps its lines
    context['rows'] = [(label, one_line(value, 500), link) for label, value, link in context['rows']]
    now = datetime.now(IST)
    logo = _logo()
    context.update(
        received=f'{now.day} {now:%b %Y, %H:%M} IST',
        preview=one_line(data.get('message') or data.get('article') or context['heading'], 140),
        logo=LOGO_ID if logo else '',
    )
    message = EmailMultiAlternatives(
        subject=one_line(context['subject'], 150),
        body=render_to_string('enquiries/email/base.txt', context),
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[settings.NOTIFY_TO],
        reply_to=[data['email']],
    )
    message.attach_alternative(render_to_string('enquiries/email/base.html', context), 'text/html')
    if logo:
        # The logo travels inside the email, so it shows even where pictures from the web are blocked.
        message.mixed_subtype = 'related'
        image = MIMEImage(logo, 'png')
        image.add_header('Content-ID', f'<{LOGO_ID}>')
        image.add_header('Content-Disposition', 'inline', filename='sagework.png')
        message.attach(image)
    try:
        message.send()
    except Exception as error:  # the server, the network, or a header Django turned down
        code = getattr(error, 'smtp_code', '')
        logger.error('A form was kept but could not be emailed: %s %s', type(error).__name__, code)
        return False
    return True
