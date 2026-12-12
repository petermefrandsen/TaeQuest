from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel

from app.db import database_ok

router = APIRouter(tags=["health"])


class Health(BaseModel):
    status: Literal["ok"]


class Ready(BaseModel):
    status: Literal["ok", "degraded"]
    database: bool


@router.get("/health")
async def health() -> Health:
    """Liveness: the API process is up."""
    return Health(status="ok")


@router.get("/ready")
async def ready() -> Ready:
    """Readiness: the API can reach its dependencies."""
    db = await database_ok()
    return Ready(status="ok" if db else "degraded", database=db)
