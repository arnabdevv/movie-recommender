from pydantic import BaseModel, EmailStr, field_validator
from typing import List, Optional
from datetime import datetime


# ── Auth schemas ──────────────────────────────────────────────────────────────

class SignupRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    liked_genres: List[str]

    @field_validator("password")
    @classmethod
    def password_strength(cls, v):
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters")
        return v

    @field_validator("liked_genres")
    @classmethod
    def at_least_one_genre(cls, v):
        if not v:
            raise ValueError("Please select at least one genre")
        return v


class LoginRequest(BaseModel):
    username: str   # OAuth2PasswordRequestForm uses 'username' field
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ── User schemas ──────────────────────────────────────────────────────────────

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    liked_genres: List[str]
    created_at: datetime

    model_config = {"from_attributes": True}


class UpdateGenresRequest(BaseModel):
    liked_genres: List[str]

    @field_validator("liked_genres")
    @classmethod
    def at_least_one_genre(cls, v):
        if not v:
            raise ValueError("Please select at least one genre")
        return v


# ── Movie schemas ─────────────────────────────────────────────────────────────

class MovieCard(BaseModel):
    """Compact movie info for cards/lists."""
    movie_id: int
    title: str
    genres: List[str]
    poster_url: Optional[str] = None


class MovieDetail(BaseModel):
    """Full movie info for the detail page."""
    movie_id: int
    title: str
    overview: str
    genres: List[str]
    keywords: List[str]
    cast: List[str]
    director: str
    poster_url: Optional[str] = None
    vote_average: Optional[float] = None
    release_date: Optional[str] = None


class RecommendResponse(BaseModel):
    source_movie: MovieCard
    recommendations: List[MovieCard]


class SearchResponse(BaseModel):
    query: str
    results: List[MovieCard]
    total: int


class GenreListResponse(BaseModel):
    genres: List[str]
