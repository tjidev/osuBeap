import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from fastapi.testclient import TestClient
from main import app
from services.settings_service import SettingsService
from models import SettingsModel

client = TestClient(app)

def test_settings_endpoints():
    # Test GET settings
    response = client.get("/api/settings")
    assert response.status_code == 200
    data = response.json()
    assert "theme" in data
    assert "downloadPath" in data

    # Test POST settings
    new_cfg = data.copy()
    new_cfg["defaultMinSimilarity"] = 80
    post_resp = client.post("/api/settings", json=new_cfg)
    assert post_resp.status_code == 200
    assert post_resp.json()["defaultMinSimilarity"] == 80

def test_downloads_endpoints():
    response = client.get("/api/downloads")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
