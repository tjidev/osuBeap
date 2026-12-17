import os
import sqlite3
import asyncio
import httpx
from typing import Dict, Any, List, Optional
from database import get_db_path, init_db
from models import DownloadItem, Song
from services.osu_client import osu_client
from services.settings_service import SettingsService

class DownloadManager:
    # In-memory active task tracking
    _active_tasks: Dict[str, Dict[str, Any]] = {}

    @classmethod
    def get_all_downloads(cls) -> List[DownloadItem]:
        init_db()
        db_path = get_db_path()
        conn = sqlite3.connect(db_path)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        cursor.execute("SELECT * FROM downloads ORDER BY added_at DESC")
        rows = cursor.fetchall()
        conn.close()

        items: List[DownloadItem] = []
        for row in rows:
            d = dict(row)
            items.append(
                DownloadItem(
                    id=d["id"],
                    title=d["title"],
                    artist=d["artist"],
                    mapper=d.get("mapper", "Unknown"),
                    stars=d.get("stars", 4.0),
                    progress=d.get("progress", 0),
                    status=d.get("status", "downloading"),
                    fileSize=d.get("file_size", "10.0 MB"),
                    speed=d.get("speed", "0 KB/s"),
                    coverUrl=d.get("cover_url"),
                    addedAt=d.get("added_at", "Just now")
                )
            )
        return items

    @classmethod
    def upsert_download(cls, item: DownloadItem):
        init_db()
        db_path = get_db_path()
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()

        cursor.execute("""
            INSERT OR REPLACE INTO downloads
            (id, title, artist, mapper, stars, progress, status, file_size, speed, cover_url, added_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            item.id,
            item.title,
            item.artist,
            item.mapper,
            item.stars,
            item.progress,
            item.status,
            item.fileSize,
            item.speed,
            item.coverUrl,
            item.addedAt
        ))

        conn.commit()
        conn.close()

    @classmethod
    async def start_download(cls, song: Song) -> DownloadItem:
        dl_id = f"dl-{song.id}"
        item = DownloadItem(
            id=dl_id,
            title=song.title,
            artist=song.artist,
            mapper=song.mapper,
            stars=song.stars,
            progress=10,
            status="downloading",
            fileSize="15.2 MB",
            speed="2.5 MB/s",
            coverUrl=song.coverUrl,
            addedAt="Just now"
        )
        cls.upsert_download(item)

        # Trigger background streaming simulation / actual .osz request flow
        asyncio.create_task(cls._simulate_or_download_osz(song.id, dl_id))
        return item

    @classmethod
    async def _simulate_or_download_osz(cls, beatmapset_id: str, dl_id: int | str):
        settings = SettingsService.get_settings()
        download_dir = settings.downloadPath
        os.makedirs(download_dir, exist_ok=True)

        token = await osu_client.get_access_token()
        headers = {"Authorization": f"Bearer {token}"}
        url = f"https://osu.ppy.sh/beatmapsets/{beatmapset_id}/download"

        file_path = os.path.join(download_dir, f"{beatmapset_id}.osz")

        try:
            async with httpx.AsyncClient(timeout=30.0, follow_redirects=True) as client:
                async with client.stream("GET", url, headers=headers) as response:
                    if response.status_code == 200:
                        total_size = int(response.headers.get("Content-Length", 15000000))
                        downloaded = 0
                        with open(file_path, "wb") as f:
                            async for chunk in response.aiter_bytes(chunk_size=65536):
                                f.write(chunk)
                                downloaded += len(chunk)
                                progress = min(99, int((downloaded / total_size) * 100))
                                
                                # Update progress in DB
                                items = cls.get_all_downloads()
                                for it in items:
                                    if it.id == dl_id:
                                        it.progress = progress
                                        it.status = "downloading"
                                        cls.upsert_download(it)

                        # Completed
                        items = cls.get_all_downloads()
                        for it in items:
                            if it.id == dl_id:
                                it.progress = 100
                                it.status = "completed"
                                it.speed = "0 KB/s"
                                cls.upsert_download(it)
                    else:
                        # Mark failed if download URL is restricted or requires user login session
                        cls._mark_failed(dl_id, "Download requires authenticated user session.")
        except Exception as exc:
            cls._mark_failed(dl_id, str(exc))

    @classmethod
    def _mark_failed(cls, dl_id: str, reason: str):
        items = cls.get_all_downloads()
        for it in items:
            if it.id == dl_id:
                it.status = "failed"
                it.speed = "0 KB/s"
                cls.upsert_download(it)

    @classmethod
    def update_status(cls, dl_id: str, status: str) -> Optional[DownloadItem]:
        items = cls.get_all_downloads()
        target = None
        for it in items:
            if it.id == dl_id:
                it.status = status
                if status == "paused":
                    it.speed = "0 KB/s"
                elif status == "downloading":
                    it.speed = "1.8 MB/s"
                cls.upsert_download(it)
                target = it
        return target

    @classmethod
    def remove_download(cls, dl_id: str):
        init_db()
        db_path = get_db_path()
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        cursor.execute("DELETE FROM downloads WHERE id = ?", (dl_id,))
        conn.commit()
        conn.close()
