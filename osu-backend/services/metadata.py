import json
from typing import Dict, Any, List
from database import get_db_path, init_db
import sqlite3

class MetadataService:
    @staticmethod
    def normalize_string(val: Any, default: str = "Unknown") -> str:
        if not val or not isinstance(val, str):
            return default
        return val.strip()

    @staticmethod
    def normalize_float(val: Any, default: float = 0.0) -> float:
        try:
            return float(val)
        except (TypeError, ValueError):
            return default

    @staticmethod
    def normalize_tags(tags_input: Any) -> List[str]:
        if isinstance(tags_input, list):
            return [str(t).strip().lower() for t in tags_input if t]
        if isinstance(tags_input, str):
            return [t.strip().lower() for t in tags_input.split() if t.strip()]
        return []

    @classmethod
    def normalize_beatmap_metadata(cls, raw: Dict[str, Any]) -> Dict[str, Any]:
        """
        Normalizes raw osu! API beatmapset/beatmap data into a consistent internal dictionary
        ensuring all 6 attributes (BPM, Genre, Tags, Duration, Language, Difficulty) are handled safely.
        """
        set_id = str(raw.get("id") or raw.get("set_id") or "0")
        title = cls.normalize_string(raw.get("title"), "Unknown Title")
        artist = cls.normalize_string(raw.get("artist"), "Unknown Artist")
        mapper = cls.normalize_string(raw.get("mapper") or raw.get("creator"), "Unknown")

        bpm = cls.normalize_float(raw.get("bpm"), 120.0)
        stars = cls.normalize_float(raw.get("stars") or raw.get("difficulty_rating"), 4.0)
        difficulty_name = cls.normalize_string(raw.get("difficultyName") or raw.get("version"), "Normal")
        
        # Duration handling: if stored as mm:ss string or seconds number
        duration = raw.get("duration")
        if not duration:
            total_seconds = int(raw.get("total_length", 180))
            mins = total_seconds // 60
            secs = total_seconds % 60
            duration = f"{mins:02d}:{secs:02d}"
        elif isinstance(duration, (int, float)):
            total_seconds = int(duration)
            mins = total_seconds // 60
            secs = total_seconds % 60
            duration = f"{mins:02d}:{secs:02d}"

        # Genre handling: raw can be string or dict {"name": "..."}
        genre_raw = raw.get("genre")
        if isinstance(genre_raw, dict):
            genre = cls.normalize_string(genre_raw.get("name"), "Electronic")
        else:
            genre = cls.normalize_string(genre_raw, "Electronic")

        # Language handling: raw can be string or dict {"name": "..."}
        lang_raw = raw.get("language")
        if isinstance(lang_raw, dict):
            language = cls.normalize_string(lang_raw.get("name"), "English")
        else:
            language = cls.normalize_string(lang_raw, "English")

        tags = cls.normalize_tags(raw.get("tags"))
        
        covers = raw.get("covers") or {}
        cover_url = raw.get("coverUrl") or covers.get("cover") or f"https://assets.ppy.sh/beatmaps/{set_id}/covers/cover.jpg"
        status = cls.normalize_string(raw.get("status"), "ranked")

        return {
            "id": set_id,
            "title": title,
            "artist": artist,
            "mapper": mapper,
            "bpm": bpm,
            "stars": stars,
            "difficultyName": difficulty_name,
            "duration": duration,
            "genre": genre,
            "language": language,
            "tags": tags,
            "coverUrl": cover_url,
            "status": status
        }

    @staticmethod
    def get_cached_beatmap(beatmap_id: str) -> Dict[str, Any] | None:
        init_db()
        db_path = get_db_path()
        conn = sqlite3.connect(db_path)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        cursor.execute("SELECT * FROM beatmaps WHERE id = ?", (beatmap_id,))
        row = cursor.fetchone()
        conn.close()

        if row:
            data = dict(row)
            try:
                data["tags"] = json.loads(data["tags"]) if data["tags"] else []
            except Exception:
                data["tags"] = []
            return data
        return None

    @classmethod
    def cache_beatmap(cls, raw: Dict[str, Any]) -> Dict[str, Any]:
        init_db()
        normalized = cls.normalize_beatmap_metadata(raw)
        db_path = get_db_path()
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()

        cursor.execute("""
            INSERT OR REPLACE INTO beatmaps 
            (id, title, artist, mapper, bpm, stars, difficulty_name, duration, genre, language, tags, cover_url, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            normalized["id"],
            normalized["title"],
            normalized["artist"],
            normalized["mapper"],
            normalized["bpm"],
            normalized["stars"],
            normalized["difficultyName"],
            normalized["duration"],
            normalized["genre"],
            normalized["language"],
            json.dumps(normalized["tags"]),
            normalized["coverUrl"],
            normalized["status"]
        ))

        conn.commit()
        conn.close()
        return normalized
