import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from fastapi.testclient import TestClient
from main import app
from services.osu_client import osu_client

client = TestClient(app)

def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"ok": True}

def test_search_endpoint_empty_query():
    response = client.get("/api/beatmaps/search?q=")
    assert response.status_code == 200
    assert response.json() == []
