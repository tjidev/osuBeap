import time
import httpx
from fastapi import HTTPException, status
from config import settings

class OsuAPIClient:
    def __init__(self):
        self.token_url = "https://osu.ppy.sh/oauth/token"
        self.api_base_url = "https://osu.ppy.sh/api/v2"
        self._access_token: str | None = None
        self._token_expires_at: float = 0.0

    async def _authenticate(self):
        client_id = settings.OSU_CLIENT_ID
        client_secret = settings.OSU_CLIENT_SECRET

        if not client_id or not client_secret or client_id == "your_client_id_here":
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"osu! API credentials are not configured correctly in backend .env (Client ID length: {len(client_id) if client_id else 0}, Secret length: {len(client_secret) if client_secret else 0})."
            )

        payload = {
            "client_id": client_id,
            "client_secret": client_secret,
            "grant_type": "client_credentials",
            "scope": "public"
        }

        async with httpx.AsyncClient(timeout=15.0) as client:
            try:
                response = await client.post(self.token_url, data=payload)
                if response.status_code != 200:
                    raise HTTPException(
                        status_code=status.HTTP_502_BAD_GATEWAY,
                        detail=f"Failed to authenticate with osu! API (Status {response.status_code}): {response.text}"
                    )
                data = response.json()
                self._access_token = data.get("access_token")
                expires_in = data.get("expires_in", 86400)
                self._token_expires_at = time.time() + expires_in - 60
            except httpx.RequestError as exc:
                raise HTTPException(
                    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                    detail=f"Network error connecting to osu! OAuth server: {str(exc)}"
                )

    async def get_access_token(self) -> str:
        if not self._access_token or time.time() >= self._token_expires_at:
            await self._authenticate()
        return self._access_token

    async def search_beatmapsets(self, query: str, cursor_string: str | None = None) -> dict:
        token = await self.get_access_token()
        headers = {
            "Authorization": f"Bearer {token}",
            "Accept": "application/json",
            "Content-Type": "application/json",
            "User-Agent": "osuBeap-Desktop-App"
        }
        params = {"q": query}
        if cursor_string:
            params["cursor_string"] = cursor_string

        async with httpx.AsyncClient(timeout=20.0) as client:
            try:
                response = await client.get(f"{self.api_base_url}/beatmapsets/search", headers=headers, params=params)
                if response.status_code == 401:
                    # Token might have expired or been revoked, re-authenticate once
                    await self._authenticate()
                    token = await self.get_access_token()
                    headers["Authorization"] = f"Bearer {token}"
                    response = await client.get(f"{self.api_base_url}/beatmapsets/search", headers=headers, params=params)

                if response.status_code != 200:
                    raise HTTPException(
                        status_code=response.status_code,
                        detail=f"osu! API search error (Status {response.status_code}): {response.text}"
                    )
                return response.json()
            except httpx.TimeoutException:
                raise HTTPException(
                    status_code=status.HTTP_504_GATEWAY_TIMEOUT,
                    detail="Timeout connecting to osu! API search endpoint."
                )
            except httpx.RequestError as exc:
                raise HTTPException(
                    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                    detail=f"Network error communicating with osu! API: {str(exc)}"
                )

osu_client = OsuAPIClient()
