# TaeQuest developer commands. Run `make` or `make help` to list them.
COMPOSE ?= docker compose

.DEFAULT_GOAL := help
.PHONY: help up down restart build logs ps clean psql \
	test test-api test-web lint fmt check \
	web-dev web-build web-preview

help: ## List commands
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-12s\033[0m %s\n", $$1, $$2}'

## --- Docker stack ---
up: ## Start the whole stack (web :5173, api :8000, db :5432, redis :6379)
	$(COMPOSE) up -d --build
	@echo "Web: http://localhost:5173   API: http://localhost:8000/docs"

down: ## Stop the stack
	$(COMPOSE) down

restart: down up ## Restart the stack

build: ## Rebuild images
	$(COMPOSE) build

logs: ## Follow logs (make logs s=api for one service)
	$(COMPOSE) logs -f $(s)

ps: ## Show running services
	$(COMPOSE) ps

clean: ## Stop the stack and delete the database volume
	$(COMPOSE) down -v

psql: ## Open psql in the database
	$(COMPOSE) exec db psql -U taequest -d taequest

## --- Checks (run inside the containers) ---
test: test-api test-web ## Run all tests

test-api: ## Backend tests (pytest)
	$(COMPOSE) run --rm --no-deps api pytest

test-web: ## Frontend tests (vitest)
	$(COMPOSE) run --rm --no-deps web pnpm test

lint: ## Lint and type check backend (ruff, ty) and frontend (svelte-check)
	$(COMPOSE) run --rm --no-deps api sh -c "ruff check . && ruff format --check . && ty check"
	$(COMPOSE) run --rm --no-deps web pnpm check

fmt: ## Format backend code
	$(COMPOSE) run --rm --no-deps api ruff format .

check: lint test ## Everything CI runs

## --- Frontend without Docker (needs Node 22 and pnpm) ---
web-dev: ## Run the frontend dev server locally
	cd frontend && pnpm install && pnpm dev

web-build: ## Build the static site like GitHub Pages does
	cd frontend && pnpm install && BASE_PATH=/TaeQuest pnpm build

web-preview: web-build ## Preview the static build at http://localhost:4173/TaeQuest
	cd frontend && BASE_PATH=/TaeQuest pnpm preview
