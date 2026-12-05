"""Configuration centralisée, lue depuis les variables d'environnement."""
from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy.engine import URL

ROOT = Path(__file__).resolve().parents[3] if len(Path(__file__).resolve().parents) > 3 else Path(".")


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=(ROOT / ".env", ".env"), extra="ignore")

    # DATABASE_URL, si elle est définie, remplace les variables POSTGRES_*
    database_url: str | None = None
    postgres_user: str = "taskflow"
    postgres_password: str = ""
    postgres_db: str = "taskflow"
    postgres_host: str = "localhost"
    postgres_port: int = 5432
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    # Authentification
    jwt_secret: str = ""
    access_token_minutes: int = 60
    cookie_secure: bool = False  # à passer à true dès que le site est servi en HTTPS

    # Compte qui reçoit les anciennes tâches lors de la migration
    admin_email: str = ""
    admin_password: str = ""
    admin_full_name: str = "Administrator"

    @property
    def sqlalchemy_url(self) -> str | URL:
        if self.database_url:
            return self.database_url
        # URL.create échappe correctement les caractères spéciaux du mot de passe
        return URL.create(
            "postgresql+psycopg",
            username=self.postgres_user,
            password=self.postgres_password,
            host=self.postgres_host,
            port=self.postgres_port,
            database=self.postgres_db,
        )

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
