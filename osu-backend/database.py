import sqlite3
from config import settings

def get_db_path():
    # Parse sqlite:///./osu_recommendations.db -> ./osu_recommendations.db
    db_url = settings.DATABASE_URL
    if db_url.startswith("sqlite:///"):
        return db_url.replace("sqlite:///", "")
    return "osu_recommendations.db"

def init_db():
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    # Cached song metadata table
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

    # Downloads table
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

    # Settings table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        )
    """)

    conn.commit()
    conn.close()

def get_db():
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()
