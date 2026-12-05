"""Routes REST des tâches."""
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path, Query, Response, status
from sqlalchemy.orm import Session

from app.api.deps import CurrentUser
from app.db.session import get_db
from app.models.task import Task, TaskPriority, TaskStatus
from app.schemas.task import TaskCreate, TaskRead, TaskStats, TaskUpdate
from app.services import task_service as service

router = APIRouter(prefix="/api/tasks", tags=["tasks"])
Db = Annotated[Session, Depends(get_db)]
TaskId = Annotated[int, Path(ge=1, le=2_147_483_647)]


def find_task(task_id: TaskId, db: Db, user: CurrentUser) -> Task:
    # La tâche d'un autre utilisateur est traitée comme inexistante (404)
    task = service.get_task(db, user.id, task_id)
    if task is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Task not found")
    return task


FoundTask = Annotated[Task, Depends(find_task)]


@router.get("", response_model=list[TaskRead])
def list_tasks(
    db: Db,
    user: CurrentUser,
    search: Annotated[str | None, Query(max_length=150)] = None,
    status: TaskStatus | None = None,
    priority: TaskPriority | None = None,
    sort_by: service.SortField = "created_at",
    order: service.SortOrder = "desc",
    limit: Annotated[int | None, Query(ge=1, le=100)] = None,
):
    return service.list_tasks(db, user.id, search=search, status=status, priority=priority,
                              sort_by=sort_by, order=order, limit=limit)


@router.post("", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
def create_task(data: TaskCreate, db: Db, user: CurrentUser):
    return service.create_task(db, user.id, data)


# Déclarée avant /{task_id} pour que "stats" ne soit pas lu comme un identifiant
@router.get("/stats", response_model=TaskStats)
def stats(db: Db, user: CurrentUser):
    return service.get_stats(db, user.id)


@router.get("/{task_id}", response_model=TaskRead)
def read_task(task: FoundTask):
    return task


@router.patch("/{task_id}", response_model=TaskRead)
def update_task(data: TaskUpdate, task: FoundTask, db: Db):
    return service.update_task(db, task, data)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task: FoundTask, db: Db):
    service.delete_task(db, task)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
