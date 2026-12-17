# osu! Music Recommendation Frontend

Frontend application for discovering similar songs from the osu! beatmap database, managing beatmap downloads, and configuring recommendation preferences. Built with **React**, **Vite**, and **Tailwind CSS v4** in a minimalist dark theme, and structured for integration with a Python **FastAPI** backend.

## Project Structure

```text
src/
├── components/
│   ├── BeatmapCover.jsx        # Reusable beatmap cover + star rating badge with fallback
│   ├── FindSimilarButton.jsx   # Recommendation trigger with loading & error states
│   ├── Navbar.jsx              # Consistent page header + mobile menu trigger
│   ├── SelectedSongCard.jsx    # Reference beatmap metadata & Change/Remove actions
│   ├── Sidebar.jsx             # Responsive navigation (Home, Downloads, Settings)
│   ├── SimilarSongResults.jsx  # Sorted recommendation cards + similarity breakdown
│   ├── SimilaritySettings.jsx  # Similarity slider & collapsible advanced filters
│   └── SongSearch.jsx          # Debounced beatmap search with loading/empty/error states
├── data/
│   └── mockOsuData.js          # Isolated mock songs, recommendations, downloads, settings
├── pages/
│   ├── DownloadsView.jsx       # Downloads queue, status, progress, Retry/Cancel/Open
│   ├── HomeView.jsx            # Main Similar Songs workflow
│   └── SettingsView.jsx        # Backend URL, download path, scoring weights, cache, theme
├── services/
│   └── api.js                  # Centralized API service placeholder for FastAPI
├── App.jsx                     # Root layout, navigation, and shared state
├── index.css                   # Tailwind CSS v4 import & custom utilities
└── main.jsx                    # Entry point
```

## Expected Data Structures

### 1. Song / Beatmap
```json
{
  "id": "51234",
  "title": "Circles",
  "artist": "cYsmix",
  "mapper": "Monstrata",
  "bpm": 175,
  "stars": 5.42,
  "difficultyName": "Extra",
  "duration": "03:15",
  "genre": "Electronic",
  "language": "English",
  "tags": ["osu", "ranked", "electronic"],
  "coverUrl": "https://assets.ppy.sh/beatmaps/51234/covers/cover.jpg",
  "status": "ranked"
}
```

### 2. Recommendation
Includes all **Song** fields plus:
```json
{
  "similarity": 96,
  "breakdown": {
    "bpm": 98,
    "tags": 85,
    "genre": 92,
    "duration": 95,
    "language": 100,
    "difficulty": 94
  }
}
```

### 3. Download Item
```json
{
  "id": "dl-33123",
  "title": "Imagination",
  "artist": "SPYAIR",
  "mapper": "Monstrata",
  "stars": 5.6,
  "progress": 68,
  "status": "downloading",
  "fileSize": "18.5 MB",
  "speed": "3.4 MB/s",
  "coverUrl": "https://assets.ppy.sh/beatmaps/33123/covers/cover.jpg",
  "addedAt": "Just now"
}
```
Allowed `status` values: `"completed" | "downloading" | "paused" | "failed"`.

### 4. Settings
```json
{
  "theme": "minimalist-dark",
  "downloadPath": "C:/Users/osu/Songs/Downloads",
  "apiBaseUrl": "http://localhost:8000/api",
  "defaultMinSimilarity": 75,
  "weightBpm": 30,
  "weightTags": 25,
  "weightGenre": 20,
  "weightDifficulty": 25,
  "autoCacheClear": true,
  "maxCacheSizeGb": 5
}
```

## FastAPI Backend Integration Map

All mock data access is isolated in `src/services/api.js`. Replace each method in `apiService` with real HTTP calls using `VITE_API_BASE_URL`:

| Mock Method in `apiService` | Future FastAPI Endpoint |
| :--- | :--- |
| `searchBeatmaps(query)` | `GET /api/beatmaps/search?q={query}` |
| `getRecommendations(referenceSong, filters)` | `POST /api/recommendations` |
| `getDownloads()` | `GET /api/downloads` |
| `queueDownload(song)` | `POST /api/downloads/start` |
| `getSettings()` | `GET /api/settings` |
| `saveSettings(settings)` | `POST /api/settings` |
| `testConnection(apiBaseUrl)` | `GET {apiBaseUrl}/health` |
