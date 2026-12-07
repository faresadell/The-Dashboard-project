"""
HTTP hardening / observability middleware.

* SecurityHeadersMiddleware — adds the standard browser-side protections to
  every response (MIME sniffing, clickjacking, referrer leakage, feature
  policy, HSTS when served over HTTPS).
* ProcessTimeMiddleware     — exposes `X-Process-Time` (ms) so slow endpoints
  are visible straight from the browser network tab, and logs anything slower
  than SLOW_REQUEST_MS.

Both are pure ASGI middlewares (no BaseHTTPMiddleware) so they add almost no
overhead and don't interfere with streaming responses or WebSockets.
"""
from __future__ import annotations

import logging
import time
from typing import Iterable

from starlette.datastructures import MutableHeaders
from starlette.types import ASGIApp, Message, Receive, Scope, Send

logger = logging.getLogger(__name__)

SLOW_REQUEST_MS = 1000

# Swagger UI / ReDoc load their assets from a CDN and use inline scripts, so a
# strict CSP would break /docs. API responses are JSON and don't need one, but
# we still ship a locked-down default for everything that is not a docs page.
_DOCS_PREFIXES: tuple[str, ...] = ("/docs", "/redoc")

_BASE_HEADERS: dict[str, str] = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
    "Cross-Origin-Opener-Policy": "same-origin",
}
_API_CSP = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'"


class SecurityHeadersMiddleware:
    def __init__(self, app: ASGIApp, *, hsts: bool = True, docs_prefixes: Iterable[str] = _DOCS_PREFIXES):
        self.app = app
        self.hsts = hsts
        self.docs_prefixes = tuple(docs_prefixes)

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        path: str = scope.get("path", "")
        is_docs = path.startswith(self.docs_prefixes)
        is_https = scope.get("scheme") == "https" or any(
            k == b"x-forwarded-proto" and v == b"https" for k, v in scope.get("headers", [])
        )

        async def send_wrapper(message: Message) -> None:
            if message["type"] == "http.response.start":
                headers = MutableHeaders(scope=message)
                for name, value in _BASE_HEADERS.items():
                    headers.setdefault(name, value)
                if not is_docs:
                    headers.setdefault("Content-Security-Policy", _API_CSP)
                if self.hsts and is_https:
                    headers.setdefault("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
            await send(message)

        await self.app(scope, receive, send_wrapper)


class ProcessTimeMiddleware:
    def __init__(self, app: ASGIApp, *, slow_ms: int = SLOW_REQUEST_MS):
        self.app = app
        self.slow_ms = slow_ms

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        started = time.perf_counter()

        async def send_wrapper(message: Message) -> None:
            if message["type"] == "http.response.start":
                elapsed_ms = (time.perf_counter() - started) * 1000
                MutableHeaders(scope=message)["X-Process-Time"] = f"{elapsed_ms:.1f}ms"
                if elapsed_ms >= self.slow_ms:
                    logger.warning(
                        "Slow request: %s %s took %.0f ms",
                        scope.get("method", "?"), scope.get("path", "?"), elapsed_ms,
                    )
            await send(message)

        await self.app(scope, receive, send_wrapper)
