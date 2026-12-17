import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from services.metadata import MetadataService

def test_metadata_normalization():
    raw_sample = {
        "id": 12345,
        "title": "  Test Song Title  ",
        "artist": "Test Artist",
        "creator": "TestMapper",
        "bpm": "175.5",
        "difficulty_rating": 5.25,
        "version": "Extra",
        "total_length": 215,
        "genre": {"name": "Rock"},
        "language": {"name": "Japanese"},
        "tags": "osu anime jump stream",
        "status": "ranked"
    }

    norm = MetadataService.normalize_beatmap_metadata(raw_sample)

    assert norm["id"] == "12345"
    assert norm["title"] == "Test Song Title"
    assert norm["artist"] == "Test Artist"
    assert norm["mapper"] == "TestMapper"
    assert norm["bpm"] == 175.5
    assert norm["stars"] == 5.25
    assert norm["difficultyName"] == "Extra"
    assert norm["duration"] == "03:35"
    assert norm["genre"] == "Rock"
    assert norm["language"] == "Japanese"
    assert norm["tags"] == ["osu", "anime", "jump", "stream"]
    assert norm["status"] == "ranked"

def test_metadata_caching():
    sample = {
        "id": "99988",
        "title": "Cached Track",
        "artist": "Cache Artist",
        "bpm": 160.0,
        "stars": 4.5,
        "tags": ["cache", "test"],
        "genre": "Electronic",
        "language": "English"
    }

    # Cache it
    MetadataService.cache_beatmap(sample)

    # Retrieve from cache
    cached = MetadataService.get_cached_beatmap("99988")
    assert cached is not None
    assert cached["title"] == "Cached Track"
    assert cached["bpm"] == 160.0
    assert cached["tags"] == ["cache", "test"]
