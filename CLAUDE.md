# TaeQuest – notes for humans and AI agents

Taekwondo theory trainer and (later) club/promotion platform. Architecture: [docs/architecture.md](docs/architecture.md).

## Layout

- `frontend/` – SvelteKit 3 + Svelte 5 (runes) + TypeScript, built static with `adapter-static`. Deployed to GitHub Pages by `.github/workflows/pages.yml`. Must not depend on the API yet.
  - `src/lib/curriculum/` – terms and sounds as JSON plus types. See [docs/curriculum.md](docs/curriculum.md).
  - `src/lib/quiz.ts` – quiz question generation (pure, unit tested).
  - `src/lib/speech.svelte.ts` – audio: recorded clip if a term has `audio`, otherwise browser `ko-KR` speech synthesis.
  - Imports use `#lib/...` with explicit file extensions (SvelteKit 3), and `$app/env` (not `$app/environment`).
- `backend/` – FastAPI + Pydantic + SQLAlchemy (async, asyncpg), Arq worker. uv, Ruff, **ty (not mypy)**, pytest.
- `compose.yaml` + `Makefile` – local stack: web, api, worker, PostgreSQL + pgvector, Redis.

## Commands

| What | Docker | Local |
| --- | --- | --- |
| Start | `make up` | `cd frontend && pnpm dev` / `cd backend && uv run uvicorn app.main:app --reload` |
| Tests | `make test` | `pnpm test` / `uv run pytest` |
| Lint + types | `make lint` | `pnpm check` / `uv run ruff check . && uv run ty check` |

Run tests and lint before every PR. CI (`.github/workflows/ci.yml`) runs the same.

## Conventions

- Every user-facing string exists in English and Danish (`src/lib/i18n.ts`, `Localized` fields in the curriculum).
- Curriculum changes must keep `curriculum.spec.ts` green: it checks that every pronounced letter maps to a sound, and that IPA matches.
- Korean accuracy matters more than coverage. When unsure about a pronunciation, leave the term out.
