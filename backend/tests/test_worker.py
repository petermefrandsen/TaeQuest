import asyncio

from app.worker.main import ping


def test_ping() -> None:
    assert asyncio.run(ping({})) == "pong"
