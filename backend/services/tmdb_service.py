"""
TMDB Service
------------
Fetches poster URLs and extra metadata (rating, release date) from
The Movie Database API using the movie_id that's already in our dataset.

Get a free API key at: https://www.themoviedb.org/settings/api
"""

import asyncio
import httpx
from typing import Optional
from core.config import get_settings

settings = get_settings()


async def fetch_movie_metadata(movie_id: int) -> dict:
    """
    Returns {poster_url, vote_average, release_date} for a given TMDB movie_id.
    Returns empty dict on any error so the app still works without posters.
    """
    if not settings.TMDB_API_KEY or settings.TMDB_API_KEY == "your_tmdb_api_key_here":
        return {}

    url = f"{settings.TMDB_BASE_URL}/movie/{movie_id}"
    params = {"api_key": settings.TMDB_API_KEY, "language": "en-US"}

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(url, params=params)
            if resp.status_code != 200:
                return {}
            data = resp.json()

        poster_path = data.get("poster_path")
        return {
            "poster_url": f"{settings.TMDB_IMAGE_BASE_URL}{poster_path}" if poster_path else None,
            "vote_average": data.get("vote_average"),
            "release_date": data.get("release_date"),
        }

    except (httpx.RequestError, httpx.TimeoutException):
        return {}


async def enrich_movies_with_posters(movies: list[dict]) -> list[dict]:
    """
    Fetch TMDB metadata for a list of movie cards concurrently.
    Uses httpx async to run all requests in parallel.
    """
    async def enrich_one(movie: dict) -> dict:
        meta = await fetch_movie_metadata(movie["movie_id"])
        return {**movie, **meta}

    return await asyncio.gather(*[enrich_one(m) for m in movies])
