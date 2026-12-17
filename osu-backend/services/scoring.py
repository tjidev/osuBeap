import math
from typing import Dict, Any, List, Tuple

class ScoringEngine:
    DEFAULT_WEIGHTS = {
        "bpm": 0.25,
        "tags": 0.25,
        "genre": 0.20,
        "duration": 0.15,
        "language": 0.10,
        "difficulty": 0.05
    }

    @staticmethod
    def calculate_bpm_similarity(bpm1: float, bpm2: float) -> float:
        if not bpm1 or not bpm2 or bpm1 <= 0 or bpm2 <= 0:
            return 0.0
        diff = abs(bpm1 - bpm2)
        # Using a gaussian decay or proportional difference
        # If BPM is within 5%, similarity is high. Max difference penalty at 50 BPM.
        similarity = max(0.0, 1.0 - (diff / 50.0))
        return float(similarity)

    @staticmethod
    def calculate_genre_similarity(genre1: str, genre2: str) -> float:
        if not genre1 or not genre2:
            return 0.0
        g1 = genre1.strip().lower()
        g2 = genre2.strip().lower()
        return 1.0 if g1 == g2 else 0.0

    @staticmethod
    def calculate_tag_similarity(tags1: List[str], tags2: List[str]) -> float:
        set1 = set(t.strip().lower() for t in tags1 if t)
        set2 = set(t.strip().lower() for t in tags2 if t)
        
        if not set1 or not set2:
            return 0.0

        intersection = len(set1.intersection(set2))
        union = len(set1.union(set2))
        
        if union == 0:
            return 0.0
        
        return float(intersection / union)

    @staticmethod
    def duration_to_seconds(duration_str: str) -> int:
        if not duration_str or not isinstance(duration_str, str):
            return 180
        parts = duration_str.strip().split(":")
        try:
            if len(parts) == 2:
                return int(parts[0]) * 60 + int(parts[1])
            elif len(parts) == 3:
                return int(parts[0]) * 3600 + int(parts[1]) * 60 + int(parts[2])
            return int(duration_str)
        except (ValueError, TypeError):
            return 180

    @classmethod
    def calculate_duration_similarity(cls, dur1: str | int, dur2: str | int) -> float:
        secs1 = dur1 if isinstance(dur1, int) else cls.duration_to_seconds(dur1)
        secs2 = dur2 if isinstance(dur2, int) else cls.duration_to_seconds(dur2)

        if secs1 <= 0 or secs2 <= 0:
            return 0.0

        diff = abs(secs1 - secs2)
        # Penalty scaling: 60 seconds difference results in lower similarity, max diff 180s
        similarity = max(0.0, 1.0 - (diff / 180.0))
        return float(similarity)

    @staticmethod
    def calculate_language_similarity(lang1: str, lang2: str) -> float:
        if not lang1 or not lang2:
            return 0.0
        l1 = lang1.strip().lower()
        l2 = lang2.strip().lower()
        return 1.0 if l1 == l2 else 0.0

    @staticmethod
    def calculate_difficulty_similarity(stars1: float, stars2: float) -> float:
        if not stars1 or not stars2:
            return 0.0
        diff = abs(stars1 - stars2)
        # Star rating difference max penalty at 3.0 stars delta
        similarity = max(0.0, 1.0 - (diff / 3.0))
        return float(similarity)

    @classmethod
    def normalize_weights(cls, custom_weights: Dict[str, float] | None = None) -> Dict[str, float]:
        weights = dict(custom_weights or cls.DEFAULT_WEIGHTS)
        
        # Validate non-negative
        for k in weights:
            if weights[k] < 0:
                weights[k] = 0.0

        total = sum(weights.values())
        if total <= 0:
            # Fallback to equal or default weights if all zero/negative
            return dict(cls.DEFAULT_WEIGHTS)

        # Normalize to sum to 1.0 (100%)
        return {k: v / total for k, v in weights.items()}

    @classmethod
    def compute_similarity(
        cls, 
        reference: Dict[str, Any], 
        candidate: Dict[str, Any], 
        custom_weights: Dict[str, float] | None = None
    ) -> Tuple[int, Dict[str, int], List[str]]:
        """
        Computes the weighted multi-attribute similarity between reference and candidate.
        Returns: (final_percentage, breakdown_percentages, unavailable_attributes)
        """
        weights = cls.normalize_weights(custom_weights)
        
        raw_scores: Dict[str, float] = {}
        unavailable: List[str] = []

        # 1. BPM
        if reference.get("bpm") is not None and candidate.get("bpm") is not None:
            raw_scores["bpm"] = cls.calculate_bpm_similarity(reference["bpm"], candidate["bpm"])
        else:
            unavailable.append("bpm")

        # 2. Tags
        if reference.get("tags") is not None and candidate.get("tags") is not None:
            raw_scores["tags"] = cls.calculate_tag_similarity(reference["tags"], candidate["tags"])
        else:
            unavailable.append("tags")

        # 3. Genre
        if reference.get("genre") is not None and candidate.get("genre") is not None:
            raw_scores["genre"] = cls.calculate_genre_similarity(reference["genre"], candidate["genre"])
        else:
            unavailable.append("genre")

        # 4. Duration
        if reference.get("duration") is not None and candidate.get("duration") is not None:
            raw_scores["duration"] = cls.calculate_duration_similarity(reference["duration"], candidate["duration"])
        else:
            unavailable.append("duration")

        # 5. Language
        if reference.get("language") is not None and candidate.get("language") is not None:
            raw_scores["language"] = cls.calculate_language_similarity(reference["language"], candidate["language"])
        else:
            unavailable.append("language")

        # 6. Difficulty
        if reference.get("stars") is not None and candidate.get("stars") is not None:
            raw_scores["difficulty"] = cls.calculate_difficulty_similarity(reference["stars"], candidate["stars"])
        else:
            unavailable.append("difficulty")

        # Handle weight redistribution for missing metadata
        active_weights = {k: w for k, w in weights.items() if k not in unavailable}
        active_total = sum(active_weights.values())

        if active_total <= 0:
            return 0, {k: 0 for k in weights}, unavailable

        # Redistribute proportionally
        normalized_active_weights = {k: w / active_total for k, w in active_weights.items()}

        final_score_decimal = 0.0
        breakdown_percentages: Dict[str, int] = {}

        for attr in weights:
            if attr in raw_scores:
                score_val = raw_scores[attr]
                breakdown_percentages[attr] = int(round(score_val * 100))
                weight_share = normalized_active_weights.get(attr, 0.0)
                final_score_decimal += score_val * weight_share
            else:
                breakdown_percentages[attr] = 0

        final_percentage = int(round(final_score_decimal * 100))
        final_percentage = max(0, min(100, final_percentage))

        return final_percentage, breakdown_percentages, unavailable
