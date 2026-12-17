from typing import List
from fastapi import APIRouter, Query, Depends
from services.osu_client import osu_client
from models import Song

router = APIRouter(prefix="/api/beatmaps", tags=["Beatmaps"])

@router.get("/search", response_model=List[Song])
async def search_beatmaps(q: str = Query("", description="Search query for title, artist, or mapper")):
    if not q.strip():
        return []

    data = await osu_client.search_beatmapsets(query=q)
    raw_sets = data.get("beatmapsets", [])
    
    formatted_songs: List[Song] = []

    for bs in raw_sets:
        # Extract metadata from osu! API v2 beatmapset object
        set_id = str(bs.get("id"))
        title = bs.get("title", "Unknown Title")
        artist = bs.get("artist", "Unknown Artist")
        
        # Creator / Mapper
        mapper = bs.get("creator", "Unknown")

        # Cover URLs
        covers = bs.get("covers", {})
        cover_url = covers.get("cover") or covers.get("list") or f"https://assets.ppy.sh/beatmaps/{set_id}/covers/cover.jpg"

        # Status (ranked, loved, approved, qualified, pending, wip)
        status = bs.get("status", "ranked")

        # Tags
        tags_str = bs.get("tags", "")
        tags = [t.strip() for t in tags_str.split() if t.strip()] if isinstance(tags_str, str) else []

        # Beatmaps inside this set (take the highest difficulty or default)
        beatmaps = bs.get("beatmaps", [])
        if beatmaps:
            # Sort by difficulty rating (stars) descending to pick top difficulty
            sorted_maps = sorted(beatmaps, key=lambda m: m.get("difficulty_rating", 0.0), reverse=True)
            top_map = sorted_maps[0]

            bpm = float(top_map.get("bpm", bs.get("bpm", 120.0)))
            stars = float(top_map.get("difficulty_rating", 4.0))
            difficulty_name = top_map.get("version", "Normal")
            
            # Duration in seconds -> mm:ss formatting
            total_seconds = int(top_map.get("total_length", 180))
            mins = total_seconds // 60
            secs = total_seconds % 60
            duration = f"{mins:02d}:{secs:02d}"
        else:
            bpm = float(bs.get("bpm", 120.0))
            stars = 4.0
            difficulty_name = "Normal"
            duration = "03:00"

        # Genre & Language
        genre_obj = bs.get("genre", {})
        genre = genre_obj.get("name", "Electronic") if isinstance(genre_obj, dict) else "Electronic"

        lang_obj = bs.get("language", {})
        language = lang_obj.get("name", "English") if isinstance(lang_obj, dict) else "English"

        formatted_songs.append(
            Song(
                id=set_id,
                title=title,
                artist=artist,
                mapper=mapper,
                bpm=bpm,
                stars=stars,
                difficultyName=difficulty_name,
                duration=duration,
                genre=genre,
                language=language,
                tags=tags,
                coverUrl=cover_url,
                status=status
            )
        )

    return formatted_songs
