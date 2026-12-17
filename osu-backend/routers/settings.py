from fastapi import APIRouter
from models import SettingsModel
from services.settings_service import SettingsService
from services.osu_client import osu_client

router = APIRouter(prefix="/api/settings", tags=["Settings"])

@router.get("", response_model=SettingsModel)
def get_settings():
    return SettingsService.get_settings()

@router.post("", response_model=SettingsModel)
def save_settings(settings: SettingsModel):
    return SettingsService.save_settings(settings)

@router.get("/health")
async def test_connection():
    try:
        token = await osu_client.get_access_token()
        if token:
            return {"ok": True, "message": "Connected to FastAPI backend and osu! API v2 successfully."}
    except Exception as exc:
        return {"ok": False, "message": str(exc)}
    return {"ok": True, "message": "Connected successfully."}
