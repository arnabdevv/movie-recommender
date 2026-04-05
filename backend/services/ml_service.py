"""
ML Service
----------
Loads movies.pkl and similarity.pkl once at startup and exposes:
  - recommend_by_movie()   → cosine-similarity based recommendations
  - recommend_by_genres()  → genre-filtered home feed
  - search_movies()        → title + genre fuzzy search
  - get_all_genres()       → unique genre list for sign-up UI
  - get_movie_detail()     → full metadata for one movie
"""

import pickle
import pandas as pd
from pathlib import Path
from typing import List, Optional
from core.config import get_settings

settings = get_settings()


class MLService:
    def __init__(self):
        self.movies_df: Optional[pd.DataFrame] = None
        self.similarity = None
        self._loaded = False

    def load(self):
        """Called once at app startup."""
        movies_path = Path(settings.MOVIES_PKL_PATH)
        similarity_path = Path(settings.SIMILARITY_PKL_PATH)

        if not movies_path.exists():
            raise FileNotFoundError(f"movies.pkl not found at {movies_path}")
        if not similarity_path.exists():
            raise FileNotFoundError(f"similarity.pkl not found at {similarity_path}")

        with open(movies_path, "rb") as f:
            self.movies_df = pickle.load(f)

        with open(similarity_path, "rb") as f:
            self.similarity = pickle.load(f)

        # Normalise column names (notebook uses 'crew' for director)
        if "crew" in self.movies_df.columns:
            self.movies_df = self.movies_df.rename(columns={"crew": "director"})

        self._loaded = True
        print(f"✅ ML models loaded — {len(self.movies_df)} movies")

    def _check_loaded(self):
        if not self._loaded:
            raise RuntimeError("MLService not loaded. Call .load() first.")

    # ── Genre helpers ─────────────────────────────────────────────────────────

    def get_all_genres(self) -> List[str]:
        self._check_loaded()
        genres = set()
        for g_list in self.movies_df["genres"]:
            if isinstance(g_list, list):
                genres.update(g_list)
            elif isinstance(g_list, str):
                genres.update([g.strip() for g in g_list.strip("[]").split(",")])
        return sorted(genres)

    def _parse_list_field(self, value) -> List[str]:
        """Safely parse a field that may be a list or a string repr of a list."""
        if isinstance(value, list):
            return value
        if isinstance(value, str):
            return [v.strip().strip("'\"") for v in value.strip("[]").split(",") if v.strip()]
        return []

    def _row_to_card(self, row: pd.Series, poster_url: Optional[str] = None) -> dict:
        return {
            "movie_id": int(row["movie_id"]),
            "title": str(row["title"]),
            "genres": self._parse_list_field(row.get("genres", [])),
            "poster_url": poster_url,
        }

    # ── Home feed: genre-based ────────────────────────────────────────────────

    def recommend_by_genres(
        self,
        liked_genres: List[str],
        limit: int = 20,
        offset: int = 0,
    ) -> List[dict]:
        """
        Return movies that share at least one genre with the user's preferences.
        Sorted by how many liked genres they match (best match first).
        """
        self._check_loaded()
        liked_lower = {g.lower() for g in liked_genres}

        scores = []
        for idx, row in self.movies_df.iterrows():
            movie_genres = {g.lower() for g in self._parse_list_field(row.get("genres", []))}
            overlap = len(liked_lower & movie_genres)
            if overlap > 0:
                scores.append((idx, overlap))

        scores.sort(key=lambda x: x[1], reverse=True)
        paginated = scores[offset: offset + limit]

        return [self._row_to_card(self.movies_df.loc[idx]) for idx, _ in paginated]

    # ── Similar movies: cosine similarity ────────────────────────────────────

    def recommend_by_movie(self, movie_id: int, top_n: int = 10) -> dict:
        """Return top_n similar movies for a given movie_id."""
        self._check_loaded()

        matches = self.movies_df[self.movies_df["movie_id"] == movie_id]
        if matches.empty:
            return None

        idx = matches.index[0]
        distances = self.similarity[idx]
        ranked = sorted(enumerate(distances), key=lambda x: x[1], reverse=True)

        # Skip index 0 (the movie itself)
        top_indices = [i for i, _ in ranked if i != idx][:top_n]

        source = self._row_to_card(self.movies_df.loc[idx])
        recs = [self._row_to_card(self.movies_df.loc[i]) for i in top_indices]

        return {"source_movie": source, "recommendations": recs}

    # ── Search ────────────────────────────────────────────────────────────────

    def search_movies(self, query: str, limit: int = 20) -> List[dict]:
        """
        Search by movie title OR genre.
        Title match is case-insensitive substring; genre match is exact (case-insensitive).
        Results are deduplicated and sorted: title matches first, then genre matches.
        """
        self._check_loaded()
        q = query.strip().lower()
        if not q:
            return []

        title_matches = []
        genre_matches = []
        seen_ids = set()

        for _, row in self.movies_df.iterrows():
            mid = int(row["movie_id"])
            title_lower = str(row["title"]).lower()
            movie_genres = {g.lower() for g in self._parse_list_field(row.get("genres", []))}

            card = self._row_to_card(row)

            if q in title_lower and mid not in seen_ids:
                title_matches.append(card)
                seen_ids.add(mid)
            elif any(q in g for g in movie_genres) and mid not in seen_ids:
                genre_matches.append(card)
                seen_ids.add(mid)

        combined = title_matches + genre_matches
        return combined[:limit]

    # ── Movie detail ──────────────────────────────────────────────────────────

    def get_movie_detail(self, movie_id: int) -> Optional[dict]:
        self._check_loaded()

        matches = self.movies_df[self.movies_df["movie_id"] == movie_id]
        if matches.empty:
            return None

        row = matches.iloc[0]
        director_raw = row.get("director", [])
        director = (
            director_raw[0]
            if isinstance(director_raw, list) and director_raw
            else str(director_raw)
        )

        overview_raw = row.get("overview", "")
        if isinstance(overview_raw, list):
            overview = " ".join(str(w) for w in overview_raw)
        else:
            overview = str(overview_raw or "")

        return {
            "movie_id": int(row["movie_id"]),
            "title": str(row["title"]),
            "overview": overview,
            "genres": self._parse_list_field(row.get("genres", [])),
            "keywords": self._parse_list_field(row.get("keywords", []))[:10],
            "cast": self._parse_list_field(row.get("cast", []))[:5],
            "director": director,
            "poster_url": None,  # filled in by the router via TMDB
            "vote_average": None,
            "release_date": None,
        }


# Singleton — imported everywhere
ml_service = MLService()
