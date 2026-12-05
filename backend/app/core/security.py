"""Hachage des mots de passe (Argon2) et jetons JWT."""
from datetime import datetime, timedelta, timezone

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import Argon2Error, InvalidHashError

from app.core.config import get_settings

ALGORITHM = "HS256"
_hasher = PasswordHasher()
# Utilisé quand l'e-mail est inconnu, pour que le temps de réponse reste comparable
DUMMY_HASH = _hasher.hash("dummy-password")


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return _hasher.verify(password_hash, password)
    except (Argon2Error, InvalidHashError):
        return False


def create_token(user_id: int, version: int) -> str:
    now = datetime.now(timezone.utc)
    payload = {"sub": str(user_id), "ver": version, "iat": now,
               "exp": now + timedelta(minutes=get_settings().access_token_minutes)}
    return jwt.encode(payload, get_settings().jwt_secret, algorithm=ALGORITHM)


def decode_token(token: str) -> tuple[int, int] | None:
    try:
        data = jwt.decode(token, get_settings().jwt_secret, algorithms=[ALGORITHM],
                          options={"require": ["sub", "exp", "ver"]})
        return int(data["sub"]), int(data["ver"])
    except (jwt.InvalidTokenError, ValueError, TypeError):
        return None
