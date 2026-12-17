import os
import shutil
import sqlite3
import logging
from datetime import datetime
from config import settings

logger = logging.getLogger("uvicorn.error")

def get_db_path():
    db_url = settings.DATABASE_URL
    if db_url.startswith("sqlite:///"):
        return db_url.replace("sqlite:///", "")
    return "osu_recommendations.db"

def run_migrations(conn: sqlite3.Connection):
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS schema_migrations (
            version INTEGER PRIMARY KEY,
            applied_at TEXT NOT NULL
        )
    """)
    cursor.execute("SELECT MAX(version) FROM schema_migrations")
    row = cursor.fetchone()
    current_version = row[0] if row and row[0] is not None else 0

    # Migration v1: Base tables
    if current_version < 1:
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS beatmaps (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                artist TEXT NOT NULL,
                mapper TEXT,
                bpm REAL,
                stars REAL,
                difficulty_name TEXT,
                duration TEXT,
                genre TEXT,
                language TEXT,
                tags TEXT,
                cover_url TEXT,
                status TEXT
            )
        """)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS downloads (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                artist TEXT NOT NULL,
                mapper TEXT,
                stars REAL,
                progress INTEGER,
                status TEXT,
                file_size TEXT,
                speed TEXT,
                cover_url TEXT,
                added_at TEXT
            )
        """)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS settings (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL
            )
        """)
        cursor.execute(
            "INSERT OR IGNORE INTO schema_migrations (version, applied_at) VALUES (?, ?)",
            (1, datetime.now().isoformat())
        )
        conn.commit()

def init_db():
    db_path = get_db_path()
    db_dir = os.path.dirname(os.path.abspath(db_path))
    if db_dir and not os.path.exists(db_dir):
        os.makedirs(db_dir, exist_ok=True)

    # Idempotent migration & backup check
    if os.path.exists(db_path) and os.path.getsize(db_path) > 0:
        try:
            backup_dir = os.path.join(db_dir, "backups")
            os.makedirs(backup_dir, exist_ok=True)
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            backup_path = os.path.join(backup_dir, f"osu_recommendations_backup_{timestamp}.db")
            shutil.copy2(db_path, backup_path)
            logger.info(f"Created pre-migration database backup at {backup_path}")
        except Exception as exc:
            logger.warning(f"Failed to create database backup: {exc}")

    conn = sqlite3.connect(db_path)
    run_migrations(conn)
    conn.close()

def get_db():
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()
