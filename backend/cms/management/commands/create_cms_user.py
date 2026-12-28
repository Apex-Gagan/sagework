from getpass import getpass

from django.core.management.base import BaseCommand, CommandError
from django.core.validators import validate_email
from django.core.exceptions import ValidationError

from cms import accounts
from database.neon import query


class Command(BaseCommand):
    help = (
        'Makes a CMS user, an admin unless --role editor, asking for the password twice without '
        'showing it. With --reset, sets a new password for an existing user instead, unlocks the '
        'account and signs them out everywhere: for when nobody who can sign in is an admin.'
    )

    def add_arguments(self, parser):
        parser.add_argument('--email')
        parser.add_argument('--name')
        parser.add_argument('--role', choices=list(accounts.ROLES), default='admin')
        parser.add_argument('--reset', action='store_true', help='new password for an existing user')

    def handle(self, email=None, name=None, role='admin', reset=False, **options):
        email = accounts.normal_email(email or input('Email: '))
        try:
            validate_email(email)
        except ValidationError:
            raise CommandError('That is not an email address.') from None
        found = query('select id from cms_users where email = $1', email)
        if reset and not found:
            raise CommandError('There is no user with this email.')
        if found and not reset:
            raise CommandError('There is already a user with this email. Add --reset to set a new password.')
        if not reset:
            name = (name or input('Name: ')).strip()
            if not name:
                raise CommandError('A name is needed.')
        password = getpass('Password: ')
        problems = accounts.password_problems(password)
        if problems:
            raise CommandError(' '.join(problems))
        if getpass('Password again: ') != password:
            raise CommandError('The two passwords are not the same.')
        if reset:
            accounts.set_password(found[0]['id'], password)
            query('update cms_users set active = true where id = $1', found[0]['id'])
            self.stdout.write(f'New password set for {email}. Sign in at /admin/cms.')
            return
        query(
            'insert into cms_users (email, name, role, password_hash) values ($1, $2, $3, $4)',
            email,
            name,
            role,
            accounts.hash_password(password),
        )
        self.stdout.write(f'{accounts.ROLES[role]} {email} made. Sign in at /admin/cms.')
