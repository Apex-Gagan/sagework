#!/usr/bin/env python
"""
Django's command line, for example `python manage.py runserver 7002`.

Any Python can run it, from a plain cmd window too: the packages come from backend/.venv, which does
not have to be activated first.
"""

import os
import sys
from pathlib import Path


def use_own_packages():
    venv = Path(__file__).resolve().parent / '.venv'
    for packages in (*venv.glob('Lib/site-packages'), *venv.glob('lib/python*/site-packages')):
        # Right after this folder, so that they win over anything installed for the whole computer.
        if str(packages) not in sys.path:
            sys.path.insert(1, str(packages))


def main():
    use_own_packages()
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
    try:
        from django.core.management import execute_from_command_line
    except ImportError as error:
        raise ImportError(
            'Django is not installed yet. Set up backend/.venv first; see README.md.'
        ) from error
    execute_from_command_line(sys.argv)


if __name__ == '__main__':
    main()
