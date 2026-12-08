.PHONY: help up down lite logs backend-test frontend-dev frontend-build lint format

help:            ## Show this help
	@grep -E '^[a-z-]+:.*##' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  \033[36m%-16s\033[0m %s\n", $$1, $$2}'

up:              ## Start the full stack (docker compose)
	docker compose up -d --build

lite:            ## Start the lightweight stack
	./start-lite.sh

down:            ## Stop everything
	docker compose down

logs:            ## Tail backend logs
	docker compose logs -f backend

backend-test:    ## Run backend tests
	cd backend && SKIP_SECRET_VALIDATION=1 PYTHONPATH=. pytest tests -q

frontend-dev:    ## Run the Vite dev server
	cd frontend && npm install && npm run dev

frontend-build:  ## Production build of the frontend
	cd frontend && npm ci && npm run build

lint:            ## Lint backend (ruff)
	ruff check backend/app

format:          ## Auto-fix lint issues
	ruff check --fix backend/app
