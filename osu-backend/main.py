from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import settings
from database import init_db
from services.error_handler import global_exception_handler
from routers import health, beatmaps, recommendations, downloads, settings as settings_router

app = FastAPI(
    title="osu! Music Recommendation API",
    description="Python FastAPI backend serving beatmap searches, weighted recommendations, and downloads.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_ORIGIN, "http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Exception handler
app.add_exception_handler(Exception, global_exception_handler)

# Include routers
app.include_router(health.router, prefix="/api")
app.include_router(beatmaps.router)
app.include_router(recommendations.router)
app.include_router(downloads.router)
app.include_router(settings_router.router)

@app.on_event("startup")
def on_startup():
    init_db()

@app.get("/")
def root():
    return {"message": "Welcome to osu! Music Recommendation API. Visit /docs for Swagger UI."}
