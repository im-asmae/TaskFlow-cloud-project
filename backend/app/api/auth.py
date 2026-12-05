"""Inscription, connexion, déconnexion et profil."""
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.deps import COOKIE_NAME, CurrentUser
from app.core.config import get_settings
from app.core.security import DUMMY_HASH, create_token, hash_password, verify_password
from app.db.session import get_db
from app.models.user import User
from app.schemas.user import PasswordChange, ProfileUpdate, UserLogin, UserRead, UserRegister

router = APIRouter(prefix="/api/auth", tags=["auth"])
Db = Annotated[Session, Depends(get_db)]
EMAIL_TAKEN = "An account with this email already exists"


def open_session(response: Response, user: User) -> None:
    settings = get_settings()
    response.set_cookie(COOKIE_NAME, create_token(user.id, user.token_version),
                        max_age=settings.access_token_minutes * 60, httponly=True,
                        secure=settings.cookie_secure, samesite="lax", path="/")


def save(db: Session) -> None:
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, EMAIL_TAKEN)


@router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def register(data: UserRegister, response: Response, db: Db):
    user = User(full_name=data.full_name, email=data.email, password_hash=hash_password(data.password))
    db.add(user)
    save(db)
    open_session(response, user)
    return user


@router.post("/login", response_model=UserRead)
def login(data: UserLogin, response: Response, db: Db):
    user = db.scalar(select(User).where(User.email == data.email))
    valid = verify_password(data.password, user.password_hash if user else DUMMY_HASH)
    if not user or not valid:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid email or password")
    open_session(response, user)
    return user


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(user: CurrentUser, db: Db):
    user.token_version += 1
    db.commit()
    response = Response(status_code=status.HTTP_204_NO_CONTENT)
    response.delete_cookie(COOKIE_NAME, path="/")
    return response


@router.get("/me", response_model=UserRead)
def me(user: CurrentUser):
    return user


@router.patch("/me", response_model=UserRead)
def update_profile(data: ProfileUpdate, user: CurrentUser, db: Db):
    if data.email != user.email and not (
            data.current_password and verify_password(data.current_password, user.password_hash)):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Current password is required to change the email")
    user.full_name, user.email = data.full_name, data.email
    save(db)
    return user


@router.put("/password", status_code=status.HTTP_204_NO_CONTENT)
def change_password(data: PasswordChange, user: CurrentUser, db: Db):
    if not verify_password(data.current_password, user.password_hash):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Current password is incorrect")
    user.password_hash = hash_password(data.new_password)
    user.token_version += 1  # ferme les autres sessions
    db.commit()
    response = Response(status_code=status.HTTP_204_NO_CONTENT)
    open_session(response, user)
    return response
