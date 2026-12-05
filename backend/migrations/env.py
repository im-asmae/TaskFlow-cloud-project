from logging.config import fileConfig

from alembic import context
from sqlalchemy import create_engine, pool

from app.core.config import get_settings
from app.db.session import Base
from app.models.task import Task  # noqa: F401  (enregistre les tables)

if context.config.config_file_name:
    fileConfig(context.config.config_file_name)

engine = create_engine(get_settings().sqlalchemy_url, poolclass=pool.NullPool)
with engine.connect() as connection:
    context.configure(connection=connection, target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()
