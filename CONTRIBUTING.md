# Contributing

1. `cp backend/.env.example backend/.env` and fill in values.
2. `make up` (full stack) or `make frontend-dev` for UI-only work.
3. Install hooks: `pip install pre-commit && pre-commit install`.
4. Branch from `main`, keep PRs focused, run `make backend-test` and `cd frontend && npm run build`.

## UI conventions
Shared look lives in `frontend/src/index.css` (`glass-pro`, `glass-card`, `btn-primary`, `field`, `text-gradient`)
and motion presets in `frontend/src/lib/motion.js`. Reuse `SpotlightCard` and `AuroraBackground` rather than inventing new surfaces.
