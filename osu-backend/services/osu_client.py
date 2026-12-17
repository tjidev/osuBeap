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
        if not settings.OSU_CLIENT_ID or not settings.OSU_CLIENT_SECRET or settings.OSU_CLIENT_ID == "your_client_id_here":
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="osu! API credentials (OSU_CLIENT_ID and OSU_CLIENT_SECRET) are not configured in backend .env."
            )

        payload = {
            "client_id": settings.OSU_CLIENT_ID,
            "client_secret": settings.OSU_CLIENT_SECRET,
            "grant_type": "client_credentials",
            "scope": "public"
        }

        async with httpx.AsyncClient(timeout=10.0) as client:
            try:
                response = await client.post(self.token_url, data=payload)
                if response.status_code != 200:
                    raise HTTPException(
                        status_code=status.HTTP_502_BAD_GATEWAY,
                        detail=f"Failed to authenticate with osu! API: {response.text}"
                    )
                data = response.json()
                self._access_token = data.get("access_token")
                expires_in = data.get("expires_in", 86400)
                # Set expiration with a 60-second safety buffer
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
            "Content-Type": "application/json"
        }
        params = {"q": query}
        if cursor_string:
            params["cursor_string"] = cursor_string

        async with httpx.AsyncClient(timeout=15.0) as client:
            try:
                response = await client.get(f"{self.api_base_url}/beatmapsets/search", headers=headers, params=params)
                if response.status_code == 401:
                    # Token might have been revoked, try re-authenticating once
                    await self._authenticate()
                    token = await self.get_access_token()
                    headers["Authorization"] = f"Bearer {token}"
                    response = await client.get(f"{self.api_base_url}/beatmapsets/search", headers=headers, params=params)

                if response.status_code != 200:
                    raise HTTPException(
                        status_code=response.status_code,
                        detail=f"osu! API error during search: {response.text}"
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
