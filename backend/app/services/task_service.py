"""Logique métier et accès aux données des tâches."""
from typing import Literal

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.models.task import Task, TaskPriority, TaskStatus
from app.schemas.task import TaskCreate, TaskStats, TaskUpdate

SortField = Literal["created_at", "due_date"]
SortOrder = Literal["asc", "desc"]


def list_tasks(db: Session, owner_id: int, *, search: str | None, status: TaskStatus | None,
               priority: TaskPriority | None, sort_by: SortField, order: SortOrder,
               limit: int | None) -> list[Task]:
    query = select(Task).where(Task.owner_id == owner_id)
    if search and search.strip():
        term = search.strip().lower()
        # autoescape : les caractères % et _ saisis sont recherchés littéralement
        query = query.where(or_(
            func.lower(Task.title).contains(term, autoescape=True),
            func.lower(Task.description).contains(term, autoescape=True),
        ))
    if status:
        query = query.where(Task.status == status)
    if priority:
        query = query.where(Task.priority == priority)

    column = Task.due_date if sort_by == "due_date" else Task.created_at
    direction = column.asc() if order == "asc" else column.desc()
    # Les tâches sans date limite sont toujours placées à la fin
    query = query.order_by(direction.nulls_last(), Task.id.desc())
    if limit:
        query = query.limit(limit)
    return list(db.scalars(query))


def get_task(db: Session, owner_id: int, task_id: int) -> Task | None:
    return db.scalar(select(Task).where(Task.id == task_id, Task.owner_id == owner_id))


def create_task(db: Session, owner_id: int, data: TaskCreate) -> Task:
    values = data.model_dump()
    values["description"] = values["description"] or None
    task = Task(**values, owner_id=owner_id)
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def update_task(db: Session, task: Task, data: TaskUpdate) -> Task:
    values = data.model_dump(exclude_unset=True)
    if "description" in values:
        values["description"] = values["description"] or None
    for key, value in values.items():
        setattr(task, key, value)
    db.commit()
    db.refresh(task)
    return task


def delete_task(db: Session, task: Task) -> None:
    db.delete(task)
    db.commit()


def get_stats(db: Session, owner_id: int) -> TaskStats:
    rows = db.execute(select(Task.status, func.count(Task.id)).where(Task.owner_id == owner_id).group_by(Task.status)).all()
    counts = {status: count for status, count in rows}
    total = sum(counts.values())
    completed = counts.get(TaskStatus.COMPLETED, 0)
    return TaskStats(
        total=total,
        pending=counts.get(TaskStatus.PENDING, 0),
        in_progress=counts.get(TaskStatus.IN_PROGRESS, 0),
        completed=completed,
        progress=round(completed * 100 / total, 1) if total else 0.0,
    )
