"""
Who is signed in. Passwords are kept only as hashes and are never read anywhere but here: no other
statement in the CMS selects `password_hash`, and no page shows it.

A signed-in browser holds a random token in a cookie that scripts cannot read. The database keeps
only the token's SHA-256, so a copy of the table signs nobody in.
"""

import hashlib
import secrets
import time
from collections import defaultdict, deque
from functools import cache

from django.contrib.auth.hashers import check_password, make_password
from django.contrib.auth.password_validation import (
    CommonPasswordValidator,
    MinimumLengthValidator,
    NumericPasswordValidator,
)
from django.core.exceptions import ValidationError

from database.neon import query, transaction

COOKIE = 'cms_session'
SESSION_HOURS = 12
# After this many wrong passwords in a row, an account is locked for LOCK_MINUTES.
MAX_FAILURES = 5
LOCK_MINUTES = 15
# Sign-in attempts from one address, within WINDOW seconds, before it has to wait.
MAX_TRIES_PER_ADDRESS = 30
WINDOW = 15 * 60

ROLES = {'admin': 'Admin', 'editor': 'Editor'}
VALIDATORS = (MinimumLengthValidator(10), CommonPasswordValidator(), NumericPasswordValidator())

# What the CMS may know about a user. The hash is not among them.
USER_COLUMNS = 'id, email, name, role, active, last_login_at, created_at'


def normal_email(email):
    return (email or '').strip().lower()


def hash_password(password):
    return make_password(password)


def password_problems(password):
    """What is wrong with a new password, in words for the person choosing it."""
    problems = []
    for validator in VALIDATORS:
        try:
            validator.validate(password)
        except ValidationError as error:
            problems += error.messages
    return problems


@cache
def _decoy():
    # Checked when there is no such account, so that a wrong email takes as long as a wrong password.
    return make_password(secrets.token_urlsafe(24))


_tries = defaultdict(deque)


def too_many_tries(address):
    """Whether one address has tried to sign in too often lately. Counts this try."""
    now = time.monotonic()
    tries = _tries[address]
    while tries and now - tries[0] > WINDOW:
        tries.popleft()
    tries.append(now)
    return len(tries) > MAX_TRIES_PER_ADDRESS


def authenticate(email, password):
    """The user with this email and password, if their account is active and not locked; or None."""
    rows = query(
        'select id, email, name, role, active, password_hash, '
        'coalesce(locked_until > now(), false) as locked from cms_users where email = $1',
        normal_email(email),
    )
    user = rows[0] if rows else None
    if user is None or not user['active']:
        check_password(password, _decoy())
        return None
    upgraded = []
    right = check_password(password, user['password_hash'], setter=upgraded.append)
    if user['locked']:
        return None
    if not right:
        query(
            'update cms_users set '
            'locked_until = case when failed_logins + 1 >= $2::integer '
            "then now() + make_interval(mins => $3::integer) else locked_until end, "
            'failed_logins = case when failed_logins + 1 >= $2::integer then 0 else failed_logins + 1 end '
            'where id = $1',
            user['id'],
            MAX_FAILURES,
            LOCK_MINUTES,
        )
        return None
    statements = [
        (
            'update cms_users set failed_logins = 0, locked_until = null, last_login_at = now() '
            'where id = $1',
            [user['id']],
        )
    ]
    if upgraded:
        # Hashed again with today's settings, now that the password is known to be right.
        statements.append(
            ('update cms_users set password_hash = $2 where id = $1', [user['id'], hash_password(password)])
        )
    transaction(statements)
    return {key: user[key] for key in ('id', 'email', 'name', 'role')}


def _digest(token):
    return hashlib.sha256(token.encode()).hexdigest()


def start_session(user_id):
    """A new signed-in session: returns the token for the cookie."""
    token = secrets.token_urlsafe(32)
    query(
        'insert into cms_sessions (token_hash, user_id, csrf, expires_at) '
        'values ($1, $2, $3, now() + make_interval(hours => $4::integer))',
        _digest(token),
        user_id,
        secrets.token_urlsafe(32),
        SESSION_HOURS,
    )
    return token


def session_user(token):
    """The active user a cookie's token belongs to, with the session's form token; or None."""
    if not token or len(token) > 200:
        return None
    rows = query(
        'select u.id, u.email, u.name, u.role, s.csrf from cms_sessions s '
        'join cms_users u on u.id = s.user_id '
        'where s.token_hash = $1 and s.ended_at is null and s.expires_at > now() and u.active',
        _digest(token),
    )
    return rows[0] if rows else None


def end_session(token):
    query('update cms_sessions set ended_at = now() where token_hash = $1', _digest(token))


def set_password(user_id, password, keep_token=None):
    """
    A new password for a user. Every session of theirs ends, apart from the one that changed it, and
    a locked account is unlocked.
    """
    transaction(
        [
            (
                'update cms_users set password_hash = $2, failed_logins = 0, locked_until = null '
                'where id = $1',
                [user_id, hash_password(password)],
            ),
            (
                'update cms_sessions set ended_at = now() '
                'where user_id = $1 and ended_at is null and token_hash <> $2',
                [user_id, _digest(keep_token) if keep_token else ''],
            ),
        ]
    )


def password_is(user_id, password):
    """Whether this is the user's password now: asked before they choose a new one."""
    rows = query('select password_hash from cms_users where id = $1', user_id)
    return bool(rows) and check_password(password, rows[0]['password_hash'])
