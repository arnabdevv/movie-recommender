from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from core.security import verify_password, create_access_token, get_current_user
from schemas.schemas import SignupRequest, TokenResponse, UserResponse, UpdateGenresRequest
from services import user_service

router = APIRouter(prefix="/api/auth", tags=["Auth"])


@router.post("/signup", response_model=TokenResponse, status_code=201)
async def signup(body: SignupRequest, db: AsyncSession = Depends(get_db)):
    """
    Register a new user.
    Accepts name, email, password, and a list of liked genres.
    Returns a JWT access token immediately so the user is logged in after sign-up.
    """
    existing = await user_service.get_user_by_email(db, body.email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        )

    user = await user_service.create_user(
        db,
        name=body.name,
        email=body.email,
        password=body.password,
        liked_genres=body.liked_genres,
    )

    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer"}


@router.post("/login", response_model=TokenResponse)
async def login(
    form: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(get_db),
):
    """
    Login with email + password.
    Uses OAuth2PasswordRequestForm so it works with standard tools (Swagger, Postman).
    The 'username' field should contain the user's email address.
    """
    user = await user_service.get_user_by_email(db, form.username)
    if not user or not verify_password(form.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )

    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer"}


@router.get("/me", response_model=UserResponse)
async def get_me(current_user=Depends(get_current_user)):
    """Return the currently logged-in user's profile."""
    return current_user


@router.patch("/me/genres", response_model=UserResponse)
async def update_genres(
    body: UpdateGenresRequest,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Let the user update their liked genres from their profile settings."""
    updated = await user_service.update_user_genres(db, current_user, body.liked_genres)
    return updated
