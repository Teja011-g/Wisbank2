import os

from sqlalchemy import create_engine, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import declarative_base, sessionmaker


DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "sqlite:///./wisebank.db",
)

connect_args = {}
engine_args = {}

if DATABASE_URL.startswith("sqlite"):
    # Required only for local SQLite development.
    connect_args = {
        "check_same_thread": False,
    }
else:
    # Conservative settings for one small Render backend instance.
    engine_args = {
        # Keep three reusable PostgreSQL connections ready.
        "pool_size": 3,

        # Allow two additional temporary connections during a traffic spike.
        "max_overflow": 2,

        # Wait up to 30 seconds when every pooled connection is busy.
        "pool_timeout": 30,

        # Recreate old connections after 30 minutes.
        "pool_recycle": 1800,

        # Test a connection before giving it to an API request.
        "pool_pre_ping": True,
    }


engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    **engine_args,
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)

Base = declarative_base()


def get_db():
    """
    Creates one SQLAlchemy session for an API request.

    When the request finishes, db.close() returns the underlying
    PostgreSQL connection to the connection pool for reuse.
    """
    db = SessionLocal()

    try:
        yield db
    except SQLAlchemyError:
        db.rollback()
        raise
    finally:
        db.close()


def check_database_connection() -> bool:
    """
    Runs a very small query to verify that the database is reachable.
    Used by the Render health-check endpoint.
    """
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))

    return True