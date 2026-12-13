# Aegis — Design & Backend Upgrade Notes

## 1. Build fix (important)
`frontend/src/lib/motion.js` was imported by 14 files but **never committed** —
`.gitignore` contained `lib/`, which silently ignored `frontend/src/lib/`.
A fresh clone could not build. The file is now recreated and `.gitignore` has
`!frontend/src/lib/`.

## 2. Frontend design system (v2)
| Area | Change |
|---|---|
| `index.css` | New v2 layer: aurora background, `glass-pro`, `spotlight`, `border-spin`, `text-gradient`, `btn-primary/ghost`, `.field`, `live-dot`, marquee |
| Readability | Global floor for 7–11px text (was unreadable); gray contrast moved into the Tailwind theme (the old `!important` hack broke every `hover:text-*`) |
| `AuroraBackground` | Drifting colour blobs + masked grid + film noise + constellation canvas (cursor-reactive, pauses when tab hidden, off for reduced-motion) |
| `SpotlightCard` | Cursor-following glow via CSS vars (no re-render per pixel) |
| Layout / TopBar | Glass bar, gradient hairline, live health pills, polished ⌘K trigger |
| Sidebar | Sliding active pill (shared `layoutId`), gradient logo, a11y roles/keyboard support, live status dot |
| StatCards | Spotlight glass KPI cards, tinted glow, icon chips, animated segmented bars |
| Landing Hero | Rotating headline word, 3D cursor-tilt mockup, live alert feed, floating chips |
| LoginPage | Split layout, animated border, show/hide password, Caps-Lock hint, labels wired to inputs |

## 3. Backend hardening
* `app/core/middleware.py` — security headers (nosniff, frame DENY, CSP for API, HSTS over HTTPS, Permissions-Policy) + `X-Process-Time` + slow-request log.
* `app/core/rate_limit.py` — login brute-force limiter (default 10 failures / 15 min per IP+email → 429 + `Retry-After`). Tunable: `LOGIN_MAX_ATTEMPTS`, `LOGIN_WINDOW_SECONDS` (0 disables).
* `main.py` — GZip, JSON 500 handler with request-id, richer `/health` (version, uptime), **admin password no longer written to logs**, bootstrap password via `DEFAULT_ADMIN_PASSWORD`.
* `tests/test_hardening.py` — covers headers, HSTS, timing and limiter behaviour.

## 4. Action required — secrets
`backend/.env` is **tracked in git** and contains a JWT secret, the credential
encryption key and a Gemini API key. Rotate all of them, then:

    git rm --cached backend/.env
    git commit -m "Stop tracking backend/.env"

(`/ws/logs` now requires a valid JWT via `?token=` — fixed in phase 3.)

## 5. Phase 2 & 3
* Phase 2: shared `.glass-card` / inputs / badges, Tabs, SubTabBar, dashboard header.
* Phase 3: 404 page, spotlight feature cards, marquee tech strip, **WebSocket JWT auth**
  (`app/core/ws_auth.py`), Makefile, pre-commit (ruff, gitleaks), Dependabot, PR/issue templates,
  `SECURITY.md`, `CONTRIBUTING.md`, removed a stray tracked Vite temp file.
