from fastapi import APIRouter, Depends, HTTPException, Query
from core.security import get_current_user
from services.ml_service import ml_service
from services.tmdb_service import fetch_movie_metadata, enrich_movies_with_posters
from schemas.schemas import (
    MovieCard,
    MovieDetail,
    RecommendResponse,
    SearchResponse,
    GenreListResponse,
)

router = APIRouter(prefix="/api/movies", tags=["Movies"])


# ── Genre list (used by sign-up UI) ──────────────────────────────────────────

@router.get("/genres", response_model=GenreListResponse)
async def list_genres():
    """
    Return all unique genres in the dataset.
    Called by the sign-up page to populate the genre picker.
    No auth required.
    """
    genres = ml_service.get_all_genres()
    return {"genres": genres}


# ── Home feed ─────────────────────────────────────────────────────────────────

@router.get("/home", response_model=list[MovieCard])
async def home_feed(
    limit: int = Query(default=10, ge=1, le=50),
    offset: int = Query(default=0, ge=0),
    current_user=Depends(get_current_user),
):
    """
    Personalized home feed based on the user's liked genres.
    Returns paginated movie cards sorted by genre overlap score.
    Poster URLs are fetched from TMDB in parallel.
    """
    movies = ml_service.recommend_by_genres(
        liked_genres=current_user.liked_genres,
        limit=limit,
        offset=offset,
    )
    enriched = await enrich_movies_with_posters(movies)
    return enriched


# ── Search ────────────────────────────────────────────────────────────────────
# IMPORTANT: /search/query must be declared BEFORE /{movie_id}.
# FastAPI matches routes top-to-bottom; if /{movie_id} comes first,
# the literal string "search" gets cast to int → 422 Unprocessable Entity.

@router.get("/search/query", response_model=SearchResponse)
async def search(
    q: str = Query(..., min_length=1, description="Movie title or genre name"),
    limit: int = Query(default=20, ge=1, le=50),
    current_user=Depends(get_current_user),
):
    """
    Search movies by title substring or genre name.
    Title matches appear before genre matches in results.
    Results are enriched with TMDB poster URLs.
    """
    results = ml_service.search_movies(query=q, limit=limit)
    enriched = await enrich_movies_with_posters(results)

    return {
        "query": q,
        "results": enriched,
        "total": len(enriched),
    }


# ── Movie detail ──────────────────────────────────────────────────────────────

@router.get("/{movie_id}", response_model=MovieDetail)
async def movie_detail(
    movie_id: int,
    current_user=Depends(get_current_user),
):
    """
    Full detail for a single movie — overview, cast, director, genres, keywords.
    Poster, rating, and release date are fetched live from TMDB.
    """
    detail = ml_service.get_movie_detail(movie_id)
    if not detail:
        raise HTTPException(status_code=404, detail=f"Movie {movie_id} not found")

    tmdb_meta = await fetch_movie_metadata(movie_id)
    detail.update(tmdb_meta)
    return detail


# ── Similar movies ────────────────────────────────────────────────────────────

@router.get("/{movie_id}/similar", response_model=RecommendResponse)
async def similar_movies(
    movie_id: int,
    top_n: int = Query(default=10, ge=1, le=20),
    current_user=Depends(get_current_user),
):
    """
    Content-based recommendations using precomputed cosine similarity.
    Returns the source movie + top_n similar movies.
    All results are enriched with TMDB poster URLs in parallel.
    """
    result = ml_service.recommend_by_movie(movie_id, top_n=top_n)
    if not result:
        raise HTTPException(status_code=404, detail=f"Movie {movie_id} not found")

    all_movies = [result["source_movie"]] + result["recommendations"]
    enriched = await enrich_movies_with_posters(all_movies)

    return {
        "source_movie": enriched[0],
        "recommendations": enriched[1:],
    }
