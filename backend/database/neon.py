"""
SQL over HTTPS to the Neon database, as Neon's own serverless driver sends it
(https://neon.com/docs/serverless/serverless-driver). It needs no Postgres port, which many networks
block, and no pool of open connections.
"""

import json
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

from django.conf import settings

# Neon may first have to wake the database, which sleeps when nobody uses it.
TIMEOUT = 15


class DatabaseError(Exception):
    pass


def _send(body):
    request = Request(
        f'https://{urlsplit(settings.DATABASE_URL).hostname}/sql',
        data=json.dumps(body).encode(),
        headers={
            'Content-Type': 'application/json',
            'Neon-Connection-String': settings.DATABASE_URL,
        },
    )
    try:
        with urlopen(request, timeout=TIMEOUT) as response:
            return json.load(response)
    except HTTPError as error:
        # A refused statement: Neon says why in the body.
        raise DatabaseError(error.read().decode(errors='replace')) from None
    except (URLError, TimeoutError) as error:
        raise DatabaseError(f'Neon could not be reached: {error}') from None


def query(sql, *params):
    """Runs one statement and returns its rows as dicts. Values go in `params`, for $1, $2 …"""
    return _send({'query': sql, 'params': params})['rows']


def transaction(statements):
    """Runs (sql, params) pairs in one transaction: all of them take effect, or none does."""
    queries = [{'query': sql, 'params': params} for sql, params in statements]
    return [result['rows'] for result in _send({'queries': queries})['results']]
