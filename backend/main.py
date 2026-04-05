from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from core.database import create_tables
from services.ml_service import ml_service
from routers import auth, movies


# ── Lifespan: runs once at startup and shutdown ───────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    # STARTUP
    print("🚀 Starting Movie Recommender API...")
    await create_tables()           # Create DB tables if they don't exist
    ml_service.load()               # Load .pkl files into memory
    yield
    # SHUTDOWN
    print("👋 Shutting down...")


# ── App ───────────────────────────────────────────────────────────────────────

app = FastAPI(
    title="Movie Recommender API",
    description="Content-based movie recommendation system with personalized genre feeds.",
    version="1.0.0",
    lifespan=lifespan,
)

# ── CORS ──────────────────────────────────────────────────────────────────────
# allow_credentials=True requires explicit origins (not "*").
# Add your production domain here when deploying.

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",   # Vite dev server
        "http://localhost:3000",   # CRA / alternative dev port
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────

app.include_router(auth.router)
app.include_router(movies.router)


# ── Health check ──────────────────────────────────────────────────────────────

@app.get("/health", tags=["Health"])
async def health():
    return {
        "status": "ok",
        "ml_loaded": ml_service._loaded,
        "movie_count": len(ml_service.movies_df) if ml_service._loaded else 0,
    }
