import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    OSU_CLIENT_ID: str = os.getenv("OSU_CLIENT_ID", "")
    OSU_CLIENT_SECRET: str = os.getenv("OSU_CLIENT_SECRET", "")
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./osu_recommendations.db")
    FRONTEND_ORIGIN: str = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
    PORT: int = int(os.getenv("PORT", "8000"))

settings = Settings()
