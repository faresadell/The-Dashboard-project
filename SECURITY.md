# Security Policy

This is a graduation project, but we still take security seriously.

## Reporting a vulnerability
Please **do not** open a public issue. Contact the maintainers privately
(GitHub: open a *Security advisory* on this repository) with steps to reproduce.

## Secrets
Never commit `.env` files. Run `make setup` (or copy `.env.example` to `.env`) and
fill in your own values. If a secret is ever committed, rotate it immediately.

## Hardening already in place
- JWT auth on REST and WebSocket (`/ws/logs?token=`)
- Login brute-force limiter (429 + `Retry-After`)
- Security headers (CSP for API, HSTS over HTTPS, nosniff, frame deny)
- Scope guard on scans, signed reports, encrypted stored credentials
