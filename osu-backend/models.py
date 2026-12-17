from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class Song(BaseModel):
    id: str
    title: str
    artist: str
    mapper: Optional[str] = "Unknown"
    bpm: float = 120.0
    stars: float = 4.0
    difficultyName: Optional[str] = "Normal"
    duration: Optional[str] = "03:00"
    genre: Optional[str] = "Electronic"
    language: Optional[str] = "English"
    tags: List[str] = Field(default_factory=list)
    coverUrl: Optional[str] = None
    status: Optional[str] = "ranked"

class Breakdown(BaseModel):
    bpm: int = 80
    tags: int = 80
    genre: int = 80
    duration: int = 80
    language: int = 80
    difficulty: int = 80

class Recommendation(Song):
    similarity: int = 85
    breakdown: Breakdown = Field(default_factory=Breakdown)

class Filters(BaseModel):
    minSimilarity: int = 75
    bpmMin: int = 100
    bpmMax: int = 240
    genre: str = "all"
    difficultyMin: float = 0.0
    difficultyMax: float = 10.0
    availability: str = "all"

class RecommendationRequest(BaseModel):
    referenceSong: Song
    filters: Filters

class DownloadItem(BaseModel):
    id: str
    title: str
    artist: str
    mapper: Optional[str] = "Unknown"
    stars: float = 4.0
    progress: int = 0
    status: str = "downloading" # completed, downloading, paused, failed
    fileSize: Optional[str] = "10.0 MB"
    speed: Optional[str] = "0 KB/s"
    coverUrl: Optional[str] = None
    addedAt: Optional[str] = "Just now"

class SettingsModel(BaseModel):
    theme: str = "minimalist-dark"
    downloadPath: str = "C:/Users/osu/Songs/Downloads"
    apiBaseUrl: str = "http://localhost:8000/api"
    defaultMinSimilarity: int = 75
    weightBpm: int = 30
    weightTags: int = 25
    weightGenre: int = 20
    weightDifficulty: int = 25
    autoCacheClear: bool = True
    maxCacheSizeGb: int = 5
