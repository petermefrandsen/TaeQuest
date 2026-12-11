"""Arq worker for slow jobs (speech scoring, video analysis, AI drafting).

Run with: `uv run arq app.worker.main.WorkerSettings`
"""

from typing import Any, ClassVar

from arq.connections import RedisSettings

from app.config import get_settings


async def ping(ctx: dict[str, Any]) -> str:
    """Placeholder job, to check the worker end to end."""
    return "pong"


class WorkerSettings:
    functions: ClassVar = [ping]
    redis_settings = RedisSettings.from_dsn(get_settings().redis_url)
