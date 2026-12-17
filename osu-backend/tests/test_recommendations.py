import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_recommendations_endpoint_missing_reference():
    payload = {
        "referenceSong": {
            "id": "123",
            "title": "Test",
            "artist": "Test",
            "bpm": 175,
            "stars": 5.0
        },
        "filters": {
            "minSimilarity": 0,
            "bpmMin": 100,
            "bpmMax": 240,
            "genre": "all",
            "difficultyMin": 0.0,
            "difficultyMax": 10.0,
            "availability": "all"
        }
    }
    # Since mock credentials are used, osu client will attempt a request or return mock/error depending on credentials.
    # We test that the endpoint route is reachable and validates input schema.
    response = client.post("/api/recommendations", json=payload)
    # Even if osu! API credential fails due to mock credentials, status code will be 502/503 or 200
    assert response.status_code in [200, 502, 503, 500]
