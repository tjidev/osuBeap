import os
from dotenv import load_dotenv

# Explicitly load .env from the backend directory regardless of working directory
env_path = os.path.join(os.path.dirname(__file__), ".env")
load_dotenv(dotenv_path=env_path)

class Settings:
    OSU_CLIENT_ID: str = os.getenv("OSU_CLIENT_ID", "")
    OSU_CLIENT_SECRET: str = os.getenv("OSU_CLIENT_SECRET", "")
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./osu_recommendations.db")
    FRONTEND_ORIGIN: str = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
    PORT: int = int(os.getenv("PORT", "8000"))

settings = Settings()
