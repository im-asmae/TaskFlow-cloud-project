"""Point d'entrée de l'API TaskFlow."""
import logging
from contextlib import asynccontextmanager
from urllib.parse import urlsplit

from fastapi import Depends, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.api.auth import router as auth_router
from app.api.tasks import router as tasks_router
from app.core.config import get_settings
from app.db.session import get_db

logger = logging.getLogger("taskflow")


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Le schéma est géré par Alembic (alembic upgrade head)
    if len(get_settings().jwt_secret) < 32:
        raise RuntimeError("JWT_SECRET must be set and contain at least 32 characters")
    yield


app = FastAPI(title="TaskFlow API", version="3.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origin_list,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_credentials=True,
    allow_headers=["Content-Type"],
)


@app.middleware("http")
async def check_origin(request: Request, call_next):
    """Protection CSRF : une écriture venant d'un autre site est refusée."""
    origin = request.headers.get("origin")
    if origin and request.method not in ("GET", "HEAD", "OPTIONS"):
        same_host = urlsplit(origin).netloc == request.headers.get("host")
        if not same_host and origin not in get_settings().cors_origin_list:
            return JSONResponse(status_code=403, content={"detail": "Origin not allowed"})
    return await call_next(request)


@app.exception_handler(SQLAlchemyError)
async def database_error(_: Request, exc: SQLAlchemyError):
    logger.error("Database error", exc_info=exc)
    return JSONResponse(status_code=503, content={"detail": "Database unavailable"})


@app.get("/health", tags=["health"])
def health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"status": "ok", "database": "ok"}


app.include_router(auth_router)
app.include_router(tasks_router)
