import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from services.scoring import ScoringEngine

def test_individual_similarities():
    # BPM
    assert ScoringEngine.calculate_bpm_similarity(175, 175) == 1.0
    assert ScoringEngine.calculate_bpm_similarity(175, 225) == 0.0

    # Genre
    assert ScoringEngine.calculate_genre_similarity("Electronic", "electronic") == 1.0
    assert ScoringEngine.calculate_genre_similarity("Electronic", "Rock") == 0.0

    # Jaccard Tags
    t1 = ["osu", "ranked", "jump"]
    t2 = ["osu", "ranked", "stream"]
    # Intersection: ["osu", "ranked"] (2), Union: ["osu", "ranked", "jump", "stream"] (4) -> 2/4 = 0.5
    assert ScoringEngine.calculate_tag_similarity(t1, t2) == 0.5

    # Duration
    assert ScoringEngine.calculate_duration_similarity("03:00", "03:00") == 1.0
    assert ScoringEngine.calculate_duration_similarity("03:00", "06:00") == 0.0

    # Language
    assert ScoringEngine.calculate_language_similarity("English", "ENGLISH") == 1.0
    assert ScoringEngine.calculate_language_similarity("English", "Japanese") == 0.0

    # Difficulty
    assert ScoringEngine.calculate_difficulty_similarity(5.5, 5.5) == 1.0
    assert ScoringEngine.calculate_difficulty_similarity(5.0, 8.5) == 0.0

def test_weight_normalization():
    custom = {"bpm": 50, "tags": 50, "genre": 0, "duration": 0, "language": 0, "difficulty": 0}
    norm = ScoringEngine.normalize_weights(custom)
    assert norm["bpm"] == 0.5
    assert norm["tags"] == 0.5
    assert norm["genre"] == 0.0

def test_weighted_scoring_and_redistribution():
    ref = {
        "bpm": 175,
        "tags": ["osu", "ranked"],
        "genre": "Electronic",
        "duration": "03:15",
        "language": "English",
        "stars": 5.4
    }

    cand = {
        "bpm": 175,
        "tags": ["osu", "ranked"],
        "genre": "Electronic",
        "duration": "03:15",
        "language": "English",
        "stars": 5.4
    }

    score, breakdown, unavailable = ScoringEngine.compute_similarity(ref, cand)
    assert score == 100
    assert len(unavailable) == 0

    # Test missing metadata handling (e.g., candidate missing bpm and genre)
    cand_missing = {
        "tags": ["osu", "ranked"],
        "duration": "03:15",
        "language": "English",
        "stars": 5.4
    }

    score_m, breakdown_m, unavailable_m = ScoringEngine.compute_similarity(ref, cand_missing)
    assert "bpm" in unavailable_m
    assert "genre" in unavailable_m
    assert 0 <= score_m <= 100
