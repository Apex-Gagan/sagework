import logging
import time
from pathlib import Path

from database.neon import DatabaseError, query

logger = logging.getLogger(__name__)

SQL = (Path(__file__).parent / 'content.sql').read_text(encoding='utf-8')
# How long, in seconds, an edit in the database may take to show on the site.
KEEP = 60

_content = None
_read_at = 0.0


def site_content():
    """
    Everything the site shows from the database, read at most once a minute. While Neon cannot be
    reached, the site stays up with the content it last read.
    """
    global _content, _read_at
    now = time.monotonic()
    if _content is None or now - _read_at > KEEP:
        try:
            _content = query(SQL)[0]['content']
        except DatabaseError:
            if _content is None:
                raise
            logger.exception('The content could not be read again; showing the last read.')
        _read_at = now
    return _content


def forget():
    """Has the next page read the content again, after a change in the CMS. Until then, and if the
    database cannot be reached, the content last read stays."""
    global _read_at
    _read_at = float('-inf')
