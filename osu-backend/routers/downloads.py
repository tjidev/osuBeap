from typing import List
from fastapi import APIRouter, HTTPException, status
from models import DownloadItem, Song
from services.downloader import DownloadManager

router = APIRouter(prefix="/api/downloads", tags=["Downloads"])

@router.get("", response_model=List[DownloadItem])
def get_downloads():
    return DownloadManager.get_all_downloads()

@router.post("/start", response_model=DownloadItem)
async def start_download(song: Song):
    item = await DownloadManager.start_download(song)
    return item

@router.post("/{dl_id}/pause", response_model=DownloadItem)
def pause_download(dl_id: str):
    item = DownloadManager.update_status(dl_id, "paused")
    if not item:
        raise HTTPException(status_code=404, detail="Download item not found.")
    return item

@router.post("/{dl_id}/resume", response_model=DownloadItem)
def resume_download(dl_id: str):
    item = DownloadManager.update_status(dl_id, "downloading")
    if not item:
        raise HTTPException(status_code=404, detail="Download item not found.")
    return item

@router.post("/{dl_id}/retry", response_model=DownloadItem)
def retry_download(dl_id: str):
    item = DownloadManager.update_status(dl_id, "downloading")
    if not item:
        raise HTTPException(status_code=404, detail="Download item not found.")
    return item

@router.delete("/{dl_id}")
def cancel_download(dl_id: str):
    DownloadManager.remove_download(dl_id)
    return {"success": True, "id": dl_id}
