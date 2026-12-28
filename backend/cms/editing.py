"""
Reading and saving the rows of a collection, and the forms to edit them. Values always travel as
$1, $2 …; only the names in collections.py are written into statements. There is no statement here
that removes a row.
"""

import json
import re
from datetime import date, datetime, timedelta, timezone

from django import forms
from django.core.validators import RegexValidator

from content.store import forget
from database.neon import DatabaseError, query

PAGE_SIZE = 50
# Times are shown as the team in India reads them.
IST = timezone(timedelta(hours=5, minutes=30))
CAST = {'date': '::date', 'int': '::integer', 'bool': '::boolean'}


class SaveError(Exception):
    """What to tell the person saving, when the database turned a change down."""


def editable(collection, creating):
    return [f for f in collection.fields if not f.readonly and (creating or not f.fixed)]


def options(field):
    return list(field.options() if callable(field.options) else field.options)


# ---------- reading ----------


def _where(collection, search, status):
    parts, params = [], []
    if search and collection.search:
        escaped = re.sub(r'([\\%_])', r'\\\1', search)
        params.append(f'%{escaped}%')
        tests = [f"{column}::text ilike ${len(params)} escape '\\'" for column in collection.search]
        parts.append(f'({" or ".join(tests)})')
    if status and collection.inbox:
        params.append(status)
        parts.append(f'status = ${len(params)}')
    return (f' where {" and ".join(parts)}' if parts else ''), params


def rows(collection, search='', status='', page=1):
    """A page of a collection's rows, and how many there are in all."""
    where, params = _where(collection, search, status)
    columns = ', '.join(dict.fromkeys(collection.columns))
    found = query(
        f'select row_to_json(t) as r from (select {collection.pk}::text as _key'
        f'{", " + columns if columns else ""} from {collection.table}{where} '
        f'order by {collection.order} limit {PAGE_SIZE} offset ${len(params) + 1}::integer) t',
        *params,
        str((page - 1) * PAGE_SIZE),
    )
    total = query(f'select count(*)::integer as n from {collection.table}{where}', *params)
    return [row['r'] for row in found], total[0]['n']


def load(collection, key=None):
    """One row, by its key; a single-row table's only row without one. None if there is none."""
    if collection.single:
        found = query(f'select row_to_json(t) as r from (select * from {collection.table} limit 1) t')
    else:
        found = query(
            f'select row_to_json(t) as r from (select * from {collection.table} '
            f'where {collection.pk}::text = $1) t',
            key,
        )
    return found[0]['r'] if found else None


def counts(collections):
    """How many rows each collection has, and how many new ones each inbox has."""
    parts = [f"'{c.key}', (select count(*) from {c.table})" for c in collections]
    parts += [f"'{c.key}:new', (select count(*) from {c.table} where status = 'new')" for c in collections if c.inbox]
    return query(f'select json_build_object({", ".join(parts)}) as n')[0]['n']


# ---------- showing ----------


def when(value):
    if not value:
        return ''
    moment = datetime.fromisoformat(value).astimezone(IST)
    return f'{moment.day} {moment:%b %Y, %H:%M} IST'


def shown(field, value, short=False, labels=None):
    """A value as the CMS shows it. `labels` names a choice whose options are read from the database."""
    if value is None or value == '':
        return '—' if short else ''
    if field.kind == 'bool':
        if field.name == 'published':
            return 'Shown' if value else 'Hidden'
        return 'Yes' if value else 'No'
    if field.kind == 'date':
        day = date.fromisoformat(value)
        return f'{day.day} {day:%b %Y}'
    if field.kind == 'when':
        return when(value)
    if field.kind == 'choice':
        if labels is None:
            labels = {} if callable(field.options) else dict(options(field))
        return labels.get(value, value)
    if field.kind == 'choices':
        return ', '.join(value)
    text = str(value)
    return text[:90] + '…' if short and len(text) > 90 else text


# ---------- forms ----------


def _form_field(f):
    common = {'label': f.label, 'required': f.required, 'help_text': f.help}
    if f.kind == 'long':
        return forms.CharField(max_length=20_000, widget=forms.Textarea(attrs={'rows': 6}), **common)
    if f.kind == 'url':
        return forms.URLField(max_length=2_000, assume_scheme='https', **common)
    if f.kind == 'email':
        return forms.EmailField(max_length=300, **common)
    if f.kind == 'date':
        return forms.DateField(widget=forms.DateInput(attrs={'type': 'date'}, format='%Y-%m-%d'), **common)
    if f.kind == 'int':
        return forms.IntegerField(min_value=0, max_value=1_000_000, **common)
    if f.kind == 'bool':
        return forms.BooleanField(**{**common, 'required': False})
    if f.kind == 'choice':
        return forms.ChoiceField(choices=options(f), **common)
    if f.kind == 'choices':
        return forms.MultipleChoiceField(choices=options(f), widget=forms.CheckboxSelectMultiple, **common)
    checks = [RegexValidator(f'^(?:{f.pattern})$', f.pattern_message)] if f.pattern else []
    return forms.CharField(max_length=1_000, validators=checks, **common)


def _parser(f):
    def clean(form):
        value = form.cleaned_data.get(f.name, '')
        try:
            return f.parse(value) if value else value
        except ValueError as error:
            raise forms.ValidationError(str(error)) from None

    return clean


def form_for(collection, creating, data=None, row=None):
    """The form for a new row, or for changing `row`."""
    fields = editable(collection, creating)
    attrs = {f.name: _form_field(f) for f in fields}
    attrs.update({f'clean_{f.name}': _parser(f) for f in fields if f.parse})
    initial = {f.name: (row or {}).get(f.name, f.default) if row else f.default for f in fields}
    return type('CmsForm', (forms.Form,), attrs)(data=data, initial={k: v for k, v in initial.items() if v is not None})


# ---------- saving ----------


def _kept(field, value):
    """A cleaned value as the row keeps it, to compare with what was there."""
    if isinstance(value, date):
        return value.isoformat()
    if field.kind == 'choices':
        return list(value)
    if value is None:
        return '' if field.kind not in ('int', 'bool') else value
    return value


def _param(field, value):
    if field.kind == 'choices':
        return json.dumps(value, ensure_ascii=False)
    if field.kind == 'bool':
        return 'true' if value else 'false'
    if value is None:
        return None
    return str(value)


def _place(field, n):
    if field.kind == 'choices':
        return f'array(select json_array_elements_text(${n}::json))'
    return f'${n}{CAST.get(field.kind, "")}'


def _duplicate(collection, error):
    found = re.search(r'Key \(([^)]*)\)=', str(error))
    if not found:
        return None
    labels = [collection.by_field[name].label for name in re.findall(r'\w+', found.group(1)) if name in collection.by_field]
    return f'Another {collection.one} already has this {" and ".join(labels) or "key"}.'


def save(collection, user_id, cleaned, row=None):
    """
    Adds a row (row=None) or changes `row`, and notes who did what in cms_log, in one statement.
    Returns the row's key, or None when nothing had changed.
    """
    creating = row is None
    fields = editable(collection, creating)
    values = {f.name: _kept(f, cleaned.get(f.name)) for f in fields}
    if creating:
        changes = {name: value for name, value in values.items() if value not in ('', None, [])}
        fields_used = fields
    else:
        changes = {name: [row.get(name), value] for name, value in values.items() if row.get(name) != value}
        if not changes:
            return None
        fields_used = [f for f in fields if f.name in changes]
    params = [_param(f, values[f.name]) for f in fields_used]
    places = [_place(f, n) for n, f in enumerate(fields_used, 1)]
    if creating:
        names = ', '.join(f.name for f in fields_used)
        change = f'insert into {collection.table} ({names}) values ({", ".join(places)})'
    else:
        params.append(str(row[collection.pk]).lower() if isinstance(row[collection.pk], bool) else str(row[collection.pk]))
        sets = ', '.join(f'{f.name} = {place}' for f, place in zip(fields_used, places))
        change = f'update {collection.table} set {sets} where {collection.pk}::text = ${len(params)}'
    n = len(params)
    params += [None if user_id is None else str(user_id), 'create' if creating else 'update', collection.key, json.dumps(changes, ensure_ascii=False, default=str)]
    try:
        saved = query(
            f'with saved as ({change} returning {collection.pk}::text as key), '
            f'logged as (insert into cms_log (user_id, action, collection, item, changes) '
            f'select ${n + 1}::integer, ${n + 2}, ${n + 3}, key, ${n + 4}::jsonb from saved) '
            f'select key from saved',
            *params,
        )
    except DatabaseError as error:
        message = _duplicate(collection, error)
        if message:
            raise SaveError(message) from None
        if '"code":"23' in str(error):
            # Another rule of the table: a value it does not allow.
            raise SaveError('This could not be saved: one of its values is not allowed here.') from None
        raise
    if not saved:
        raise SaveError(f'This {collection.one} is no longer there.')
    if collection.on_site:
        forget()
    return saved[0]['key']


def log(user_id, action, collection='', item='', changes=None):
    query(
        'insert into cms_log (user_id, action, collection, item, changes) values ($1::integer, $2, $3, $4, $5::jsonb)',
        None if user_id is None else str(user_id),
        action,
        collection,
        item,
        json.dumps(changes or {}, ensure_ascii=False, default=str),
    )
