"""
Lightweight idempotent schema migrations for tables that pre-date a model change.

SQLAlchemy's Base.metadata.create_all() only creates missing tables — it does NOT
add new columns to tables that already exist. This module applies the missing
ALTER TABLE statements for the CMS feature, safely re-runnable.
"""
from sqlalchemy import inspect, text
from sqlalchemy.engine import Engine


def _column_exists(inspector, table: str, column: str) -> bool:
    try:
        cols = inspector.get_columns(table)
    except Exception:
        return False
    return any(c["name"] == column for c in cols)


def _column_type_starts_with(inspector, table: str, column: str, prefix: str) -> bool:
    try:
        cols = inspector.get_columns(table)
    except Exception:
        return False
    for c in cols:
        if c["name"] == column:
            return str(c["type"]).upper().startswith(prefix.upper())
    return False


def migrate_cms_schema(engine: Engine) -> None:
    """Bring the legacy site_content table in line with the current model."""
    inspector = inspect(engine)

    if "site_content" not in inspector.get_table_names():
        return

    statements: list[str] = []

    if not _column_exists(inspector, "site_content", "category"):
        statements.append(
            "ALTER TABLE site_content ADD COLUMN category VARCHAR(50) NOT NULL DEFAULT 'general'"
        )
        statements.append(
            "CREATE INDEX idx_site_content_category ON site_content (category)"
        )

    if not _column_exists(inspector, "site_content", "sort_order"):
        statements.append(
            "ALTER TABLE site_content ADD COLUMN sort_order INT NOT NULL DEFAULT 0"
        )

    if _column_type_starts_with(inspector, "site_content", "content_type", "ENUM"):
        statements.append(
            "ALTER TABLE site_content MODIFY COLUMN content_type VARCHAR(50) NOT NULL DEFAULT 'text'"
        )

    if not statements:
        return

    with engine.begin() as conn:
        for sql in statements:
            try:
                conn.execute(text(sql))
                print(f"[migrate_cms_schema] OK: {sql}")
            except Exception as e:
                print(f"[migrate_cms_schema] Skipped ({e.__class__.__name__}): {sql}")
