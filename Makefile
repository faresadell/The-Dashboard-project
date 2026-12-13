.PHONY: setup help up down lite logs backend-test frontend-dev frontend-build lint format

help:            ## Show this help
	@grep -E '^[a-z-]+:.*##' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  \033[36m%-16s\033[0m %s\n", $$1, $$2}'

setup:           ## Create .env with freshly generated secrets (won't overwrite)
	@test -f .env && echo ".env already exists - leaving it alone" || ( \
	  cp .env.example .env && \
	  JWT=$$(python3 -c "import secrets;print(secrets.token_urlsafe(48))") && \
	  KEY=$$(python3 -c "import base64,os;print(base64.urlsafe_b64encode(os.urandom(32)).decode())") && \
	  SIGN=$$(python3 -c "import secrets;print(secrets.token_hex(32))") && \
	  sed -i.bak "s|^JWT_SECRET=.*|JWT_SECRET=$$JWT|; s|^CREDENTIAL_ENCRYPTION_KEY=.*|CREDENTIAL_ENCRYPTION_KEY=$$KEY|; s|^REPORT_SIGNING_KEY=.*|REPORT_SIGNING_KEY=$$SIGN|" .env && rm -f .env.bak && \
	  echo "Created .env with new secrets" )

up:              ## Start the full stack (docker compose)
	@docker network inspect the-dashboard-project-_lab_network >/dev/null 2>&1 || docker network create the-dashboard-project-_lab_network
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
