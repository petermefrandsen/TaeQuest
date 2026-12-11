# Architecture

## Overview

TaeQuest is a system that allows Taekwondo practitioners to improve their skills within Taekwondo, instructors to manage their students, and censors to review and approve promotion tests.

The architecture is **AI-native** in two senses:

1. **AI in the product.** AI helps practitioners learn (a coach, pronunciation and technique feedback, adaptive practice) and helps censors and admins author content. AI always *suggests*; humans *decide* anything that affects a grade or the official curriculum.
2. **AI in development.** The codebase is set up so that AI coding agents can work on it safely: typed end to end, well tested, with specs and conventions written down in the repo.

The system is composed of a TypeScript web frontend, a Python API, a Python worker for slow AI jobs, PostgreSQL (with pgvector) and object storage for media.

## Technology choices

| Area | Choice | Why |
| --- | --- | --- |
| Backend language | **Python 3.13+** | The AI ecosystem (LLM SDKs, embeddings, speech, pose estimation) lives in Python. Latency is dominated by model calls, not by the language, so Go/Rust would buy little. A hot path can be split out into Go later if one ever appears. |
| API framework | **FastAPI** + **Pydantic** | Async, typed request/response models, and an OpenAPI spec generated for free. |
| Data access | **SQLAlchemy 2.x** (or **SQLModel** on top of it) + **Alembic** migrations | Mature, typed, works well with pgvector. |
| Python tooling | **uv** (packages, venvs, Python versions), **Ruff** (lint + format), **ty** (type checking), **pytest** | Fast, Rust-based tooling. We use **ty instead of mypy** for type checking. |
| Background jobs | **Arq** (Redis) or **Celery** | Video analysis, speech scoring, embedding and content drafting are slow and must not block requests. Arq is the lighter, async-native default; Celery if we need its ecosystem. |
| Frontend | **TypeScript**, **SvelteKit** recommended | TypeScript is required; the framework is a recommendation. SvelteKit is light and simple. **React** (e.g. Next.js or Vite) is the alternative if we want the largest ecosystem. |
| API client | **TypeScript client generated from FastAPI's OpenAPI spec** (e.g. `openapi-typescript` / `@hey-api/openapi-ts`) | Frontend and backend stay in sync with no hand-written DTOs. |
| Database | **PostgreSQL** with **pgvector** | One database for relational data and vector search over the curriculum. |
| Media storage | S3-compatible object storage | Pronunciation reference audio, student recordings and technique videos. |
| LLM / AI providers | Hosted LLM API behind a thin internal interface (e.g. Claude) | Swappable provider; prompts and evaluations versioned in the repo. |
| Testing & CI | pytest, Vitest, Playwright, GitHub Actions | Strong tests are what make AI-written changes safe to merge. |

**Not used:** Strapi or another headless CMS. The curriculum needs review, versioning and approval rules that we want to own in our own schema, and a second backend adds friction.

## AI features

| Feature | Who it helps | How it works | Human in the loop |
| --- | --- | --- | --- |
| **AI coach** | Practitioners | Answers theory questions using retrieval over the *vetted* curriculum (pgvector search), and cites the curriculum items it used. Refuses or says "I don't know" when the curriculum has no answer. | Answers are grounded only in approved curriculum. |
| **Pronunciation feedback** | Practitioners | Student records a Korean term; the worker compares it with the reference audio (speech recognition + phoneme/alignment scoring) and returns feedback on the Hangul/IPA. | Practice only, never a grade. |
| **Technique feedback** | Practitioners, instructors | Student uploads phone video; the worker runs pose estimation (e.g. MediaPipe/RTMPose) and compares key angles and timing with reference technique. | Practice feedback; instructors and censors make any judgement. |
| **AI-drafted content** | Censors, admins | Drafts quiz questions, distractors and translations from the curriculum. Drafts enter a review queue. | A censor/admin must approve a draft before it goes live. |
| **Adaptive practice** | Practitioners | Spaced repetition plus per-student weakness tracking picks which questions and techniques to drill next. | Students see why an item was chosen. |

## Architecture principles

- **Versioned curriculum.** Techniques, grades, questions and media are versioned content with a draft → review → published lifecycle. Humans and AI tools edit drafts; only reviewers publish. Every published version is immutable and referenced by tests and AI answers, so we can always tell what a student was shown.
- **Human-in-the-loop grading.** AI never decides a promotion test result. It can pre-score or flag, but a censor records the decision, and the system stores who decided and what AI suggestion they saw.
- **AI behind an interface.** All model calls go through one internal AI module (prompt templates, provider client, logging, cost tracking, evaluations). Providers and models can be swapped without touching features.
- **Slow work is async.** Anything that calls a model on media (audio, video) or runs in bulk goes through the worker. The API returns a job id; the frontend polls or subscribes for the result.
- **Evaluations as tests.** Prompts and retrieval have small evaluation sets in the repo (e.g. "coach must answer these questions from these curriculum items"), run in CI alongside unit tests.
- **AI-friendly development setup.**
  - A strong `CLAUDE.md` / `AGENTS.md` describing structure, commands and conventions.
  - Specs and decisions as Markdown in `docs/`, next to the code.
  - Typed end to end: Pydantic → OpenAPI → generated TypeScript client, checked by ty and `tsc`.
  - Fast, deterministic checks (`uv run ruff check`, `uv run ty check`, `uv run pytest`, `pnpm test`, Playwright) that agents run before every PR.
  - A monorepo so an agent can change backend, client and frontend in one PR.

### Proposed repository layout

```text
TaeQuest/
├── CLAUDE.md                # conventions and commands for humans and AI agents
├── docs/                    # architecture, database, specs, decisions
├── backend/                 # Python (uv project)
│   ├── app/
│   │   ├── api/             # FastAPI routers
│   │   ├── curriculum/      # techniques, questions, versioning, review
│   │   ├── practice/        # quizzes, adaptive practice
│   │   ├── promotion/       # promotion tests, grading decisions
│   │   ├── ai/              # provider client, prompts, retrieval, evals
│   │   └── worker/          # Arq/Celery jobs (audio, video, drafting, embeddings)
│   ├── migrations/          # Alembic
│   └── tests/
└── frontend/                # SvelteKit (or React) + generated API client
    ├── src/
    └── tests/
```

## Context diagram

The context diagram shows the system boundary and the actors and external systems that interact with it.

```mermaid
C4Context
    title System Context diagram for TaeQuest
    Enterprise_Boundary(b0, "TaeQuest") {
        Person_Ext(PractitionerExt, "Taekwondo Practitioner unregistered", "A person who practices Taekwondo")
        Person(Practitioner, "Taekwondo Practitioner", "A person who practices Taekwondo")
        Person(Instructor, "Taekwondo Instructor", "A person who teaches Taekwondo")
        Person(Censor, "Censor", "A person who reviews and approves promotion tests and curriculum")
        Person(Admin, "Admin", "A person who manages the system")

        System(TaeQuest, "TaeQuest", "Learning, practice and promotion-test platform with AI assistance")
    }

    System_Ext(LLM, "LLM provider", "Hosted large language model and embedding API")

    Rel(PractitionerExt, TaeQuest, "Learns and practices with")
    Rel(Practitioner, TaeQuest, "Learns, practices and takes tests with")
    Rel(Instructor, TaeQuest, "Manages students with")
    Rel(Censor, TaeQuest, "Reviews tests and AI drafts with")
    Rel(Admin, TaeQuest, "Manages")
    Rel(TaeQuest, LLM, "Generates answers, drafts and embeddings with", "HTTPS")
```

## Container diagram

The container diagram shows the containers that make up the system and the actors that interact with them.

```mermaid
C4Container
    title Container diagram for TaeQuest
    Person_Ext(PractitionerExt, "Taekwondo Practitioner unregistered", "A person who practices Taekwondo")
    Person(Practitioner, "Taekwondo Practitioner", "A person who practices Taekwondo")
    Person(Instructor, "Taekwondo Instructor", "A person who teaches Taekwondo")
    Person(Censor, "Censor", "Reviews promotion tests and curriculum")
    Person(Admin, "Admin", "A person who manages the system")

    System_Boundary(TaeQuest, "TaeQuest") {
        Container(Frontend, "Web App", "TypeScript, SvelteKit (or React)", "UI with generated typed API client")
        Container(API, "API", "Python, FastAPI, Pydantic, SQLAlchemy", "REST API, OpenAPI spec, auth, AI coach")
        Container(Worker, "AI Worker", "Python, Arq or Celery", "Speech scoring, pose estimation, drafting, embeddings")
        ContainerQueue(Queue, "Job Queue", "Redis", "Background jobs")
        ContainerDb(Database, "Database", "PostgreSQL + pgvector", "Users, versioned curriculum, tests, embeddings")
        ContainerDb(Storage, "Object Storage", "S3-compatible", "Reference audio, recordings, videos")
    }

    System_Ext(LLM, "LLM provider", "Hosted LLM and embedding API")

    Rel(PractitionerExt, Frontend, "Uses", "HTTPS")
    Rel(Practitioner, Frontend, "Uses", "HTTPS")
    Rel(Instructor, Frontend, "Uses", "HTTPS")
    Rel(Censor, Frontend, "Uses", "HTTPS")
    Rel(Admin, Frontend, "Manages", "HTTPS")

    Rel(Frontend, API, "Calls", "HTTPS/JSON")
    Rel(Frontend, Storage, "Uploads/downloads media", "Pre-signed URLs")
    Rel(API, Database, "Reads/writes", "SQL")
    Rel(API, Queue, "Enqueues jobs")
    Rel(API, LLM, "Coach answers", "HTTPS")
    Rel(Worker, Queue, "Consumes jobs")
    Rel(Worker, Database, "Writes results, embeddings", "SQL")
    Rel(Worker, Storage, "Reads media")
    Rel(Worker, LLM, "Drafts, embeddings", "HTTPS")
    UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```

## Component diagram

The component diagram shows the components that make up the system and the interactions between them.

For starters we are focusing on the user journey of a common user who wants to learn more about Taekwondo: view techniques, view questions, practice answering questions, and ask the AI coach about the curriculum.

```mermaid
C4Component
    title Component diagram for TaeQuest (common user slice)
    System_Boundary(TaeQuest, "TaeQuest") {
        Container_Boundary(Frontend, "Web App", "TypeScript, SvelteKit") {
            Component(FrontendTechniques, "Techniques", "View techniques with Hangul, IPA and audio")
            Component(FrontendQuestions, "Questions", "View questions")
            Component(FrontendPractice, "Practice", "Adaptive practice of questions")
            Component(FrontendCoach, "Coach", "Ask theory questions")
            Component(Client, "API Client", "Generated from OpenAPI")
        }
        Container_Boundary(API, "API", "Python, FastAPI") {
            Component(APICurriculum, "Curriculum", "Published techniques and questions")
            Component(APIPractice, "Practice", "Selects, serves and validates practice items")
            Component(APICoach, "Coach", "Retrieval over curriculum + LLM answer with citations")
            Component(APIAI, "AI module", "Provider client, prompts, logging, evals")
        }
        Container_Boundary(Database, "Database", "PostgreSQL") {
            ComponentDb(Tables, "Curriculum and progress tables", "Versioned content, attempts")
            ComponentDb(Vectors, "pgvector index", "Curriculum embeddings")
        }
    }

    System_Ext(LLM, "LLM provider", "Hosted LLM API")

    Rel(FrontendTechniques, Client, "Uses")
    Rel(FrontendQuestions, Client, "Uses")
    Rel(FrontendPractice, Client, "Uses")
    Rel(FrontendCoach, Client, "Uses")

    Rel(Client, APICurriculum, "Requests techniques/questions", "HTTPS")
    Rel(Client, APIPractice, "Requests practice items", "HTTPS")
    Rel(Client, APICoach, "Asks question", "HTTPS")

    Rel(APICurriculum, Tables, "Reads")
    Rel(APIPractice, Tables, "Reads/writes attempts")
    Rel(APICoach, Vectors, "Similarity search")
    Rel(APICoach, APIAI, "Generates grounded answer")
    Rel(APIAI, LLM, "Calls", "HTTPS")
    UpdateLayoutConfig($c4ShapeInRow="4", $c4BoundaryInRow="1")
```

## Open decisions

- Arq vs Celery for the worker (default: Arq).
- SvelteKit vs React for the frontend (default: SvelteKit).
- SQLAlchemy directly vs SQLModel.
- Authentication approach (self-hosted vs managed identity provider).
- Hosting (container platform for API and worker, managed PostgreSQL with pgvector).
- Which speech and pose models to use, and whether they run in the worker or via hosted APIs.
