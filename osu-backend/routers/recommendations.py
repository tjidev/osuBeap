from typing import List, Dict, Any
from fastapi import APIRouter, HTTPException, status
from models import RecommendationRequest, Recommendation, Breakdown
from services.osu_client import osu_client
from services.metadata import MetadataService
from services.scoring import ScoringEngine

router = APIRouter(prefix="/api/recommendations", tags=["Recommendations"])

@router.post("", response_model=List[Recommendation])
async def get_recommendations(payload: RecommendationRequest):
    ref_song = payload.referenceSong
    filters = payload.filters

    ref_dict = ref_song.model_dump()
    ref_id = str(ref_dict.get("id"))

    # 1. Collect candidate songs from osu! API using artist or title query
    query = ref_song.artist or ref_song.title
    if not query:
        query = "osu"

    try:
        search_data = await osu_client.search_beatmapsets(query=query)
    except Exception as exc:
        # Fallback query if specific artist search fails
        try:
            search_data = await osu_client.search_beatmapsets(query="ranked")
        except Exception as inner_exc:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail=f"Failed to fetch candidates from osu! API: {str(inner_exc)}"
            )

    raw_sets = search_data.get("beatmapsets", [])
    candidates: List[Dict[str, Any]] = []
    seen_ids = {ref_id}

    for bs in raw_sets:
        set_id = str(bs.get("id"))
        if set_id in seen_ids:
            continue
        seen_ids.add(set_id)

        # Normalize candidate metadata
        normalized = MetadataService.normalize_beatmap_metadata(bs)
        
        # Cache metadata in SQLite
        MetadataService.cache_beatmap(bs)

        candidates.append(normalized)

    # If we need more candidates for a robust list, perform a general search as well
    if len(candidates) < 5:
        try:
            general_data = await osu_client.search_beatmapsets(query="Jump")
            for bs in general_data.get("beatmapsets", []):
                set_id = str(bs.get("id"))
                if set_id in seen_ids:
                    continue
                seen_ids.add(set_id)
                norm = MetadataService.normalize_beatmap_metadata(bs)
                MetadataService.cache_beatmap(bs)
                candidates.append(norm)
        except Exception:
            pass

    # 2. Calculate similarity, apply filters, and build recommendations
    scored_recommendations: List[Tuple[int, Dict[str, Any], Dict[str, int]]] = []

    for cand in candidates:
        # Run Weighted Multi-Attribute Scoring Engine
        similarity_pct, breakdown_dict, unavailable_attrs = ScoringEngine.compute_similarity(ref_dict, cand)

        # 3. Apply Frontend Filters
        if similarity_pct < filters.minSimilarity:
            continue
        if cand["bpm"] < filters.bpmMin or cand["bpm"] > filters.bpmMax:
            continue
        if cand["stars"] < filters.difficultyMin or cand["stars"] > filters.difficultyMax:
            continue
        if filters.genre != "all" and cand["genre"].lower() != filters.genre.lower():
            continue
        if filters.availability != "all" and cand["status"].lower() != filters.availability.lower():
            continue

        scored_recommendations.append((similarity_pct, cand, breakdown_dict))

    # 4. Sort by final similarity score descending (highest first)
    scored_recommendations.sort(key=lambda x: x[0], reverse=True)

    # Limit to top 20 results
    top_results = scored_recommendations[:20]

    response_list: List[Recommendation] = []
    for sim_score, cand_data, breakdown_data in top_results:
        breakdown_obj = Breakdown(
            bpm=breakdown_data.get("bpm", 80),
            tags=breakdown_data.get("tags", 80),
            genre=breakdown_data.get("genre", 80),
            duration=breakdown_data.get("duration", 80),
            language=breakdown_data.get("language", 80),
            difficulty=breakdown_data.get("difficulty", 80)
        )

        rec = Recommendation(
            id=cand_data["id"],
            title=cand_data["title"],
            artist=cand_data["artist"],
            mapper=cand_data["mapper"],
            bpm=cand_data["bpm"],
            stars=cand_data["stars"],
            difficultyName=cand_data["difficultyName"],
            duration=cand_data["duration"],
            genre=cand_data["genre"],
            language=cand_data["language"],
            tags=cand_data["tags"],
            coverUrl=cand_data["coverUrl"],
            status=cand_data["status"],
            similarity=sim_score,
            breakdown=breakdown_obj
        )
        response_list.append(rec)

    return response_list
