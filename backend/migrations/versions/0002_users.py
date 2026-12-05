"""Comptes utilisateurs et propriétaire des tâches. Aucune tâche n'est supprimée."""
from datetime import datetime, timezone

import sqlalchemy as sa
from alembic import op

from app.core.config import get_settings
from app.core.security import hash_password
from app.schemas.user import UserRegister

revision = "0002"
down_revision = "0001"


def upgrade() -> None:
    bind = op.get_bind()
    orphans = bind.scalar(sa.text("SELECT COUNT(*) FROM tasks"))
    settings = get_settings()
    admin = None
    # Vérification avant toute modification du schéma
    if orphans:
        if not settings.admin_email or not settings.admin_password:
            raise RuntimeError(f"{orphans} existing task(s) need an owner: set ADMIN_EMAIL and "
                               "ADMIN_PASSWORD (8+ characters) in .env, then run the migration again.")
        admin = UserRegister(full_name=settings.admin_full_name, email=settings.admin_email,
                             password=settings.admin_password)

    users = op.create_table(
        "users",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("full_name", sa.String(100), nullable=False),
        sa.Column("email", sa.String(254), nullable=False),
        sa.Column("password_hash", sa.String(255), nullable=False),
        sa.Column("token_version", sa.Integer, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)
    op.add_column("tasks", sa.Column("owner_id", sa.Integer))

    if admin:
        bind.execute(users.insert().values(
            full_name=admin.full_name, email=admin.email, password_hash=hash_password(admin.password),
            token_version=0, created_at=datetime.now(timezone.utc)))
        bind.execute(sa.text("UPDATE tasks SET owner_id = (SELECT id FROM users WHERE email = :e)"),
                     {"e": admin.email})

    with op.batch_alter_table("tasks") as batch:
        batch.alter_column("owner_id", existing_type=sa.Integer, nullable=False)
        batch.create_foreign_key("fk_tasks_owner_id_users", "users", ["owner_id"], ["id"], ondelete="CASCADE")
        batch.create_index("ix_tasks_owner_id", ["owner_id"])


def downgrade() -> None:
    # Les tâches restent ; les comptes et la notion de propriétaire sont retirés
    with op.batch_alter_table("tasks") as batch:
        batch.drop_index("ix_tasks_owner_id")
        batch.drop_constraint("fk_tasks_owner_id_users", type_="foreignkey")
        batch.drop_column("owner_id")
    op.drop_table("users")
