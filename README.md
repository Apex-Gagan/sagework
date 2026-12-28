# Sagework website

- `frontend/`: the site itself, in React, TypeScript and Tailwind CSS (built by Vite).
- `backend/`: Django. It answers every address, puts the content in each page, serves the API and
  keeps the forms.
- The content and the form submissions are in a Neon Postgres database, read and written with plain
  SQL. Django's ORM is not used, so there are no models, migrations or Django admin.

## Setting up

You need Python 3.13 and Node 22 or later. Copy `.env.example` to `.env` and fill it in, then:

```powershell
python -m venv backend/.venv
```

```powershell
backend/.venv/Scripts/python -m pip install -r backend/requirements.txt
```

```powershell
npm --prefix frontend ci
```

```powershell
python backend/manage.py setup_database
```

The last one creates the tables that are missing and fills only those, from
`backend/database/starting_content.json`. A table that is already there keeps its rows; it only gains
the columns added to `schema.sql` since (as `alter table … add column if not exists`).

## Working on it

Run both, each in its own terminal, and open http://localhost:5173. Edits to React show at once.

```powershell
python backend/manage.py runserver 8000
```

```powershell
npm --prefix frontend run dev
```

`manage.py` finds `backend/.venv` by itself, so nothing has to be activated first.

Django alone, on any port, shows the last build, as the live site would. From cmd, for example:

```bat
cd backend
python manage.py runserver 7002
```

Then open http://localhost:7002. (Live editing on 5173 expects Django on 8000.) To make a new build:

```powershell
npm --prefix frontend run build
```

After adding or updating a package, check that Vercel will accept the lock file. Old versions of npm
(11.6 for one) write it incomplete, and the deployment then stops at `npm ci`:

```powershell
cd frontend; npx npm@11 ci --dry-run
```

If that reports something missing, run `npx npm@11 install --package-lock-only` there.

Tests, which need no database:

```powershell
python backend/manage.py test api config content enquiries pages cms
```

## Changing the content

Sign in to the CMS at `/admin/cms` (http://localhost:8000/admin/cms here). It edits every table below,
and shows what visitors sent, with a status and notes for the follow-up. The site shows a change
within about a minute. Neon's own table editor (console.neon.tech, Tables) works too;
`backend/database/schema.sql` says what each table and column is for.

| Table | What it holds |
| --- | --- |
| `sense_stats` | The Five Senses figures on About; one without a `source_url` shows only with the unfinished parts |
| `publications`, `thesis` | Academic research |
| `white_paper_series`, `white_papers` | White papers |
| `evidence_topics`, `evidence_sources` | Evidence library |
| `articles`, `news`, `podcasts`, `reels` | Articles and blogs, news, podcast, Instagram reels |
| `services`, `sectors`, `engagement_models`, `applications` | What we do |
| `questions` | DrGutsy's questions |
| `social_links`, `site_settings` | Social accounts; which unfinished parts are shown |
| `enquiries`, `article_requests` | What visitors sent: the contact form and "Read full article" |
| `cms_users`, `cms_sessions`, `cms_log` | The CMS: who may sign in, who is signed in, who changed what |

### The CMS

- **The first admin**: make it once, from the top folder. It asks for the name and the password,
  twice, without showing it:

  ```powershell
  python backend/manage.py create_cms_user --email you@example.com
  ```

  Do not add users in Neon's table editor: it would keep the password as typed, so the database
  refuses anything in `password_hash` that is not a hash.

  After that, admins add the others in the CMS under Users, as Admin or Editor. Editors change the
  content and follow up what visitors sent; admins also manage users and see the Activity log.
- **Nothing can be deleted**, by anyone. Untick "Shown on the site" to take something off the site,
  and "Can sign in" to take a person's access away. Every change and sign-in is kept in `cms_log`.
- **Passwords** are kept only as hashes (Django's PBKDF2) and never reach a page. After 5 wrong
  passwords in a row an account is locked for 15 minutes. A forgotten password: an admin sets a new
  one under Users, or, if no admin can sign in,
  `python backend/manage.py create_cms_user --email you@example.com --reset`.
- A sign-in lasts 12 hours. The cookie holds a random token that scripts cannot read; the database
  keeps only its hash. Every form must come from the CMS's own pages and carry the session's token.
- Files (white papers' Word documents, reel videos and covers) are uploaded to the Cloudflare bucket
  first; the CMS keeps their path.

## Security

- Every address under `/api/` answers only a request with the header
  `Authorization: Bearer <API_TOKEN>`; anything else gets 401.
- The token stays on the server. Whatever a browser loads, anyone can read, so the pages never
  hold it: Django puts the content in the page itself, and the forms are posted to `/forms/…`, where
  Django adds the token and passes them on (`backend/api/access.py`). That address accepts only
  forms sent from the site's own pages.
- Never use the token in React, in a phone app or in any page: only from another server.
- Vite does not read `.env` at all, and `backend/api/tests.py` fails if a secret ever turns up in a
  page, an answer, an error or the built app.
- To change the token, change it in `.env` and in the hosting project, and restart.

## Going live on Vercel

`vercel.json` holds the settings, so leave **Root Directory** empty. Give the project `DATABASE_URL`,
`API_TOKEN` and `VITE_MEDIA_BASE_URL`. `DEBUG` is not needed there, and has no effect if it is set:
a live server always runs with it off (`backend/config/wsgi.py`).

Before launch, add a rate limit for `POST /forms/*` in the host's firewall: the forms are open to
every visitor, so a script could otherwise fill the tables. The Privacy Notice also has to say that
what is sent is kept.
