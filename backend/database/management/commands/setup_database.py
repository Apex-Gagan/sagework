import json
from pathlib import Path

from django.core.management.base import BaseCommand

from database.neon import query, transaction

DATABASE_DIR = Path(__file__).resolve().parents[2]


class Command(BaseCommand):
    help = (
        'Creates the tables that are missing in the Neon database, and puts the starting content in '
        'the ones it has just created. Tables that were already there keep their rows; columns added '
        'to them since (alter table … add column if not exists) are added.'
    )

    def handle(self, **options):
        existing = {
            row['tablename']
            for row in query("select tablename from pg_tables where schemaname = 'public'")
        }
        content = json.loads(
            (DATABASE_DIR / 'starting_content.json').read_text(encoding='utf-8')
        )
        schema = (DATABASE_DIR / 'schema.sql').read_text(encoding='utf-8')
        statements = [
            (statement, [])
            for statement in schema.split(';\n')
            if 'create table' in statement or 'alter table' in statement
        ]
        filled = {table: rows for table, rows in content.items() if table not in existing}
        for table, rows in filled.items():
            # Postgres takes the rows apart itself, with each column's own type.
            statements.append(
                (
                    f'insert into {table} ({", ".join(rows[0])}) '
                    f'select {", ".join(rows[0])} from json_populate_recordset(null::{table}, $1)',
                    [json.dumps(rows, ensure_ascii=False)],
                )
            )
        transaction(statements)
        for table, rows in filled.items():
            self.stdout.write(f'{table}: created with {len(rows)} rows')
        if not filled:
            self.stdout.write('Every table already had its content; any missing tables or columns were added.')
