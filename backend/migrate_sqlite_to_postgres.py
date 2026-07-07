import os
import sqlite3
from sqlalchemy import create_engine, MetaData, insert
from models import Base

SQLITE_DB_PATH = "wisebank.db"
POSTGRES_URL = os.getenv("POSTGRES_URL")

if not POSTGRES_URL:
    raise Exception("POSTGRES_URL environment variable is missing")

if not os.path.exists(SQLITE_DB_PATH):
    raise Exception(f"SQLite database not found: {SQLITE_DB_PATH}")

postgres_engine = create_engine(POSTGRES_URL)

# Create PostgreSQL tables using your SQLAlchemy models
Base.metadata.create_all(bind=postgres_engine)

metadata = MetaData()
metadata.reflect(bind=postgres_engine)

sqlite_connection = sqlite3.connect(SQLITE_DB_PATH)
sqlite_connection.row_factory = sqlite3.Row
sqlite_cursor = sqlite_connection.cursor()

sqlite_cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
sqlite_tables = [
    row["name"]
    for row in sqlite_cursor.fetchall()
    if not row["name"].startswith("sqlite_")
]

print("SQLite tables found:", sqlite_tables)

with postgres_engine.begin() as postgres_connection:
    for table_name in sqlite_tables:
        if table_name not in metadata.tables:
            print(f"Skipping {table_name}: table not found in PostgreSQL models")
            continue

        table = metadata.tables[table_name]

        sqlite_cursor.execute(f"SELECT * FROM {table_name}")
        rows = [dict(row) for row in sqlite_cursor.fetchall()]

        if not rows:
            print(f"{table_name}: no rows to copy")
            continue

        postgres_connection.execute(insert(table), rows)
        print(f"{table_name}: copied {len(rows)} rows")

sqlite_connection.close()

print("Migration completed successfully")