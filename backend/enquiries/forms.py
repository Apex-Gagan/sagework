"""What the site's forms ask for. The browser checks the same things before it sends one."""

from django import forms

EMPTY = 'Please complete this field.'
NOT_AN_EMAIL = 'Please enter a valid email address.'


class Submission(forms.Form):
    """
    Its fields are the columns of `table`, apart from those in `not_kept`. Mistakes are worded as the
    browser words them (frontend/src/lib/fieldError.ts).
    """

    table: str
    not_kept: tuple[str, ...] = ()

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        for field in self.fields.values():
            field.error_messages['required'] = EMPTY
        self.fields['email'].error_messages['invalid'] = NOT_AN_EMAIL

    def insert(self):
        """The statement that keeps it, and its values."""
        kept = {name: value for name, value in self.cleaned_data.items() if name not in self.not_kept}
        places = ', '.join(f'${n}' for n in range(1, len(kept) + 1))
        return f'insert into {self.table} ({", ".join(kept)}) values ({places})', list(kept.values())


class EnquiryForm(Submission):
    """The form on Contact."""

    table = 'enquiries'
    # Without it there is no enquiry to keep.
    not_kept = ('consent',)

    name = forms.CharField(max_length=200)
    email = forms.EmailField()
    organisation = forms.CharField(max_length=200, required=False)
    role = forms.CharField(max_length=200, required=False)
    country = forms.CharField(max_length=100, required=False)
    enquiry_type = forms.CharField(max_length=100)
    message = forms.CharField(max_length=10_000)
    consent = forms.BooleanField()


class ArticleRequestForm(Submission):
    """"Read full article", under a white paper's summary."""

    table = 'article_requests'

    article = forms.CharField(max_length=300)
    name = forms.CharField(max_length=200)
    company = forms.CharField(max_length=200)
    email = forms.EmailField()
    mobile = forms.CharField(max_length=50, required=False)
