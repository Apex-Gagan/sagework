"""
The CMS at /admin/cms: the site's content, what visitors sent and the CMS's own users, edited by
people who sign in with their email and password. Plain SQL to Neon, as in the rest of the project;
Django's own admin, logins and sessions need its ORM and are not used.

Nothing can be deleted here. Content leaves the site by being unpublished, people by being made
inactive.
"""
