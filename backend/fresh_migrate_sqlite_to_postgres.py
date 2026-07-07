import os
import sqlite3
from sqlalchemy import create_engine, MetaData, insert, text
from models import Base

SQLITE_DB_PATH = "wisebank.db"
POSTGRES_URL = os.getenv("POSTGRES_URL")

if not POSTGRES_URL:
    raise Exception("POSTGRES_URL environment variable is missing")

if not os.path.exists(SQLITE_DB_PATH):
    raise Exception(f"SQLite database not found: {SQLITE_DB_PATH}")

postgres_engine = create_engine(POSTGRES_URL)

print("Dropping existing PostgreSQL tables...")
Base.metadata.drop_all(bind=postgres_engine)

print("Creating PostgreSQL tables...")
Base.metadata.create_all(bind=postgres_engine)

metadata = MetaData()
metadata.reflect(bind=postgres_engine)

sqlite_connection = sqlite3.connect(SQLITE_DB_PATH)
sqlite_connection.row_factory = sqlite3.Row
sqlite_cursor = sqlite_connection.cursor()

table_order = [
    "branches",
    "users",
    "loans",
    "risk_reports",
    "audit_logs",
    "password_reset_codes",
]

with postgres_engine.begin() as postgres_connection:
    for table_name in table_order:
        if table_name not in metadata.tables:
            print(f"Skipping {table_name}: table not found in PostgreSQL")
            continue

        sqlite_cursor.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name=?",
            (table_name,)
        )

        if not sqlite_cursor.fetchone():
            print(f"Skipping {table_name}: table not found in SQLite")
            continue

        sqlite_cursor.execute(f"SELECT * FROM {table_name}")
        rows = [dict(row) for row in sqlite_cursor.fetchall()]

        if not rows:
            print(f"{table_name}: no rows to copy")
            continue

        table = metadata.tables[table_name]
        postgres_connection.execute(insert(table), rows)
        print(f"{table_name}: copied {len(rows)} rows")

    print("Resetting PostgreSQL ID sequences...")

    for table_name in table_order:
        if table_name not in metadata.tables:
            continue

        try:
            postgres_connection.execute(
                text(
                    f"""
                    SELECT setval(
                        pg_get_serial_sequence('{table_name}', 'id'),
                        COALESCE((SELECT MAX(id) FROM {table_name}), 1),
                        true
                    )
                    """
                )
            )
            print(f"{table_name}: sequence reset")
        except Exception as error:
            print(f"{table_name}: sequence reset skipped - {error}")

sqlite_connection.close()

print("Fresh migration completed successfully")