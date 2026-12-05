"""Identification de l'utilisateur à partir du cookie : seule source du propriétaire."""
from typing import Annotated

from fastapi import Cookie, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import decode_token
from app.db.session import get_db
from app.models.user import User

COOKIE_NAME = "taskflow_session"


def get_current_user(db: Annotated[Session, Depends(get_db)],
                     token: Annotated[str | None, Cookie(alias=COOKIE_NAME)] = None) -> User:
    data = decode_token(token) if token else None
    user = db.get(User, data[0]) if data else None
    if user is None or user.token_version != data[1]:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Not authenticated")
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]
