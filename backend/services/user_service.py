from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from models.user import User
from core.security import hash_password
from typing import Optional


async def get_user_by_email(db: AsyncSession, email: str) -> Optional[User]:
    result = await db.execute(select(User).where(User.email == email))
    return result.scalar_one_or_none()


async def get_user_by_id(db: AsyncSession, user_id: int) -> Optional[User]:
    result = await db.execute(select(User).where(User.id == user_id))
    return result.scalar_one_or_none()


async def create_user(
    db: AsyncSession,
    name: str,
    email: str,
    password: str,
    liked_genres: list[str],
) -> User:
    user = User(
        name=name,
        email=email,
        password_hash=hash_password(password),
        liked_genres=liked_genres,
    )
    db.add(user)
    await db.flush()   # get user.id without committing
    return user


async def update_user_genres(
    db: AsyncSession,
    user: User,
    liked_genres: list[str],
) -> User:
    user.liked_genres = liked_genres
    await db.flush()
    return user
