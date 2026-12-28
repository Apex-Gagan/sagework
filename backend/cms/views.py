from urllib.parse import quote, urlencode

from django import forms
from django.conf import settings
from django.http import Http404
from django.shortcuts import redirect
from django.views.decorators.http import require_http_methods

from database.neon import DatabaseError, query

from . import accounts, editing
from .collections import BY_KEY, COLLECTIONS
from .guard import HOME, LOGIN, cms_view, harden, page, refused, same_site

# ---------- signing in and out ----------


class LoginForm(forms.Form):
    email = forms.EmailField(max_length=300)
    password = forms.CharField(max_length=500, widget=forms.PasswordInput)


def _safe_next(target):
    """Only somewhere in the CMS, never another site."""
    if target and target.startswith(HOME) and '//' not in target and '\\' not in target:
        return target
    return HOME


def _address(request):
    forwarded = request.META.get('HTTP_X_FORWARDED_FOR', '')
    return forwarded.split(',')[0].strip() or request.META.get('REMOTE_ADDR', '')


@require_http_methods(['GET', 'HEAD', 'POST'])
def login(request):
    try:
        if accounts.session_user(request.COOKIES.get(accounts.COOKIE)):
            return harden(redirect(_safe_next(request.GET.get('next'))))
        form = LoginForm(request.POST if request.method == 'POST' else None)
        error = ''
        if request.method == 'POST':
            if not same_site(request):
                return harden(refused(request, 'Sign in from the CMS’s own page.'))
            if accounts.too_many_tries(_address(request)):
                return harden(refused(request, 'Too many attempts. Wait a few minutes, then try again.', 429))
            user = form.is_valid() and accounts.authenticate(form.cleaned_data['email'], form.cleaned_data['password'])
            if user:
                token = accounts.start_session(user['id'])
                editing.log(user['id'], 'sign in')
                response = redirect(_safe_next(request.POST.get('next')))
                response.set_cookie(
                    accounts.COOKIE,
                    token,
                    max_age=accounts.SESSION_HOURS * 3600,
                    path=HOME,
                    secure=not settings.DEVELOPMENT,
                    httponly=True,
                    samesite='Lax',
                )
                return harden(response)
            error = (
                'That email and password do not match an active account. After '
                f'{accounts.MAX_FAILURES} wrong passwords in a row an account is locked for '
                f'{accounts.LOCK_MINUTES} minutes.'
            )
            # The password is never sent back to the page.
            form = LoginForm(initial={'email': request.POST.get('email', '')})
        return harden(page(request, 'cms/login.html', {'form': form, 'error': error, 'next': _safe_next(request.GET.get('next') or request.POST.get('next'))}))
    except DatabaseError:
        return harden(refused(request, 'The database cannot be reached just now. Try again soon.', 503))


@cms_view()
def logout(request):
    if request.method != 'POST':
        return redirect(HOME)
    accounts.end_session(request.cms_token)
    editing.log(request.cms_user['id'], 'sign out')
    response = redirect(LOGIN)
    response.delete_cookie(accounts.COOKIE, path=HOME, samesite='Lax')
    return response


# ---------- content ----------


@cms_view()
def dashboard(request):
    numbers = editing.counts(COLLECTIONS)
    inbox = [(c, numbers.get(f'{c.key}:new', 0), numbers.get(c.key, 0)) for c in COLLECTIONS if c.inbox]
    groups = {}
    for c in COLLECTIONS:
        if not c.inbox:
            groups.setdefault(c.group, []).append((c, numbers.get(c.key, 0)))
    return page(request, 'cms/dashboard.html', {'inbox': inbox, 'groups': groups.items()})


def _collection(key):
    collection = BY_KEY.get(key)
    if collection is None:
        raise Http404
    return collection


def _page_number(value):
    try:
        return max(1, min(10_000, int(value)))
    except (TypeError, ValueError):
        return 1


@cms_view()
def listing(request, key):
    collection = _collection(key)
    if collection.single:
        return edit(request, key, None)
    search = request.GET.get('q', '').strip()[:200]
    status = request.GET.get('status', '') if collection.inbox else ''
    number = _page_number(request.GET.get('page'))
    found, total = editing.rows(collection, search, status, number)
    columns = [collection.by_field[name] for name in collection.columns]
    # a choice's names, such as each series' title, read once for the whole page
    labels = {f.name: dict(editing.options(f)) for f in columns if f.kind == 'choice'}
    table = [
        {
            'href': f'{HOME}/{key}/{quote(row["_key"], safe="")}',
            'cells': [
                {
                    'text': editing.shown(f, row.get(f.name), short=True, labels=labels.get(f.name)),
                    # paths and links may break anywhere, so that they do not widen the table
                    'path': f.kind == 'url' or f.name in ('file', 'poster'),
                }
                for f in columns
            ],
            'status': row.get('status'),
            'hidden': row.get('published') is False,
        }
        for row in found
    ]
    kept = {name: value for name, value in (('q', search), ('status', status)) if value}
    last = max(1, -(-total // editing.PAGE_SIZE))
    return page(
        request,
        'cms/list.html',
        {
            'collection': collection,
            'columns': columns,
            'table': table,
            'total': total,
            'search': search,
            'status': status,
            'statuses': collection.by_field['status'].options if collection.inbox else (),
            'number': number,
            'last': last,
            'previous': f'?{urlencode({**kept, "page": number - 1})}' if number > 1 else '',
            'next': f'?{urlencode({**kept, "page": number + 1})}' if number < last else '',
        },
    )


@cms_view()
def new(request, key):
    collection = _collection(key)
    if not collection.can_add:
        raise Http404
    form = editing.form_for(collection, True, request.POST if request.method == 'POST' else None)
    if request.method == 'POST' and form.is_valid():
        try:
            item = editing.save(collection, request.cms_user['id'], form.cleaned_data)
            return redirect(f'{HOME}/{key}/{quote(item, safe="")}?saved=1')
        except editing.SaveError as error:
            form.add_error(None, str(error))
    return page(request, 'cms/edit.html', {'collection': collection, 'form': form, 'creating': True})


def edit(request, key, item):
    """A row's page, to change it. Behind cms_view: see edit_view, and listing for one-row tables."""
    collection = _collection(key)
    row = editing.load(collection, item)
    if row is None:
        raise Http404
    form = editing.form_for(collection, False, request.POST if request.method == 'POST' else None, row)
    unchanged = False
    if request.method == 'POST' and form.is_valid():
        try:
            saved = editing.save(collection, request.cms_user['id'], form.cleaned_data, row)
            if saved is None:
                unchanged = True
            else:
                here = f'{HOME}/{key}' if collection.single else f'{HOME}/{key}/{quote(saved, safe="")}'
                return redirect(f'{here}?saved=1')
        except editing.SaveError as error:
            form.add_error(None, str(error))
    fixed = [(f.label, editing.shown(f, row.get(f.name))) for f in collection.fields if f.readonly or f.fixed]
    return page(
        request,
        'cms/edit.html',
        {
            'collection': collection,
            'form': form,
            'fixed': fixed,
            'saved': request.method == 'GET' and request.GET.get('saved') == '1',
            'unchanged': unchanged,
            'reply_to': row.get('email') if collection.inbox else '',
            # the row's own name, from the first column of its list
            'heading': editing.shown(collection.by_field[collection.columns[0]], row.get(collection.columns[0]), short=True) if collection.columns and not collection.single else '',
        },
    )


edit_view = cms_view()(edit)


# ---------- users ----------


class UserForm(forms.Form):
    name = forms.CharField(max_length=200)
    email = forms.EmailField(max_length=300)
    role = forms.ChoiceField(choices=list(accounts.ROLES.items()), help_text='An admin also manages the users and sees the activity.')
    active = forms.BooleanField(required=False, initial=True, label='Can sign in', help_text='Untick to take away access without losing the account’s history.')
    password = forms.CharField(
        max_length=500, required=False, widget=forms.PasswordInput, label='New password',
        help_text='At least 10 characters, not a common password and not only digits.',
    )
    password_again = forms.CharField(max_length=500, required=False, widget=forms.PasswordInput, label='New password again')

    def __init__(self, *args, creating=False, own=False, **kwargs):
        super().__init__(*args, **kwargs)
        self.creating = creating
        if creating:
            self.fields['password'].required = True
            self.fields['password'].label = 'Password'
            self.fields['password_again'].required = True
            self.fields['password_again'].label = 'Password again'
            del self.fields['active']
        else:
            self.fields['password'].help_text += ' Leave empty to keep it. Setting one signs them out everywhere.'
        if own:
            # Nobody can lock themselves out, or leave the CMS without an admin.
            del self.fields['role'], self.fields['active']

    def clean_email(self):
        return accounts.normal_email(self.cleaned_data['email'])

    def clean(self):
        data = super().clean()
        password = data.get('password') or ''
        if password or self.creating:
            if password != data.get('password_again'):
                self.add_error('password_again', 'The two passwords are not the same.')
            for problem in accounts.password_problems(password):
                self.add_error('password', problem)
        return data


def _email_taken(email, but=None):
    found = query('select id from cms_users where email = $1', email)
    return bool(found) and found[0]['id'] != but


@cms_view(admin=True)
def users(request):
    people = query(
        f'select {accounts.USER_COLUMNS}, coalesce(locked_until > now(), false) as locked '
        'from cms_users order by active desc, name'
    )
    for person in people:
        person['last_login'] = editing.when(person['last_login_at']) or 'Never'
        person['role_name'] = accounts.ROLES.get(person['role'], person['role'])
    return page(request, 'cms/users.html', {'people': people, 'section': 'users'})


@cms_view(admin=True)
def user_new(request):
    form = UserForm(request.POST if request.method == 'POST' else None, creating=True)
    if request.method == 'POST' and form.is_valid():
        data = form.cleaned_data
        if _email_taken(data['email']):
            form.add_error('email', 'There is already a user with this email.')
        else:
            made = query(
                'insert into cms_users (email, name, role, password_hash, created_by) '
                'values ($1, $2, $3, $4, $5) returning id',
                data['email'], data['name'], data['role'], accounts.hash_password(data['password']), request.cms_user['id'],
            )
            editing.log(request.cms_user['id'], 'create', 'users', data['email'], {'name': data['name'], 'role': data['role']})
            return redirect(f'{HOME}/users/{made[0]["id"]}?saved=1')
    return page(request, 'cms/user.html', {'form': form, 'creating': True, 'section': 'users'})


@cms_view(admin=True)
def user_edit(request, user_id):
    found = query(f'select {accounts.USER_COLUMNS} from cms_users where id = $1', user_id)
    if not found:
        raise Http404
    person = found[0]
    own = person['id'] == request.cms_user['id']
    initial = {key: person[key] for key in ('name', 'email', 'role', 'active')}
    form = UserForm(request.POST if request.method == 'POST' else None, initial=initial, own=own)
    if request.method == 'POST' and form.is_valid():
        data = form.cleaned_data
        if _email_taken(data['email'], but=person['id']):
            form.add_error('email', 'There is already a user with this email.')
        else:
            new = {key: data.get(key, person[key]) for key in ('name', 'email', 'role', 'active')}
            changes = {key: [person[key], value] for key, value in new.items() if person[key] != value}
            if changes:
                query(
                    'update cms_users set name = $2, email = $3, role = $4, active = $5::boolean where id = $1',
                    person['id'], new['name'], new['email'], new['role'], 'true' if new['active'] else 'false',
                )
            if data.get('password'):
                accounts.set_password(person['id'], data['password'], request.cms_token if own else None)
                changes['password'] = 'set again'
            if changes:
                editing.log(request.cms_user['id'], 'update', 'users', new['email'], changes)
            return redirect(f'{HOME}/users/{person["id"]}?saved=1')
    return page(
        request,
        'cms/user.html',
        {'form': form, 'person': person, 'own': own, 'section': 'users', 'saved': request.method == 'GET' and request.GET.get('saved') == '1'},
    )


class PasswordForm(forms.Form):
    current = forms.CharField(max_length=500, widget=forms.PasswordInput, label='Current password')
    password = forms.CharField(max_length=500, widget=forms.PasswordInput, label='New password', help_text='At least 10 characters, not a common password and not only digits.')
    password_again = forms.CharField(max_length=500, widget=forms.PasswordInput, label='New password again')

    def clean(self):
        data = super().clean()
        if data.get('password') != data.get('password_again'):
            self.add_error('password_again', 'The two passwords are not the same.')
        for problem in accounts.password_problems(data.get('password') or ''):
            self.add_error('password', problem)
        return data


@cms_view()
def account(request):
    form = PasswordForm(request.POST if request.method == 'POST' else None)
    if request.method == 'POST' and form.is_valid():
        if not accounts.password_is(request.cms_user['id'], form.cleaned_data['current']):
            form.add_error('current', 'This is not your current password.')
        else:
            accounts.set_password(request.cms_user['id'], form.cleaned_data['password'], request.cms_token)
            editing.log(request.cms_user['id'], 'password')
            return redirect(f'{HOME}/account?saved=1')
    return page(request, 'cms/account.html', {'form': form, 'section': 'account', 'saved': request.method == 'GET' and request.GET.get('saved') == '1'})


@cms_view(admin=True)
def activity(request):
    entries = query(
        'select l.at, l.action, l.collection, l.item, l.changes, u.name, u.email from cms_log l '
        'left join cms_users u on u.id = l.user_id order by l.id desc limit 300'
    )
    titles = {c.key: c.title for c in COLLECTIONS} | {'users': 'Users'}
    for entry in entries:
        entry['when'] = editing.when(entry['at'])
        entry['where'] = titles.get(entry['collection'], entry['collection'])
        entry['fields'] = ', '.join(entry['changes']) if isinstance(entry['changes'], dict) else ''
    return page(request, 'cms/activity.html', {'entries': entries, 'section': 'activity'})
