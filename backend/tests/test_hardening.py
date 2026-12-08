"""
Tests for the HTTP hardening layer: security headers, timing header and the
login brute-force limiter.
"""
import pytest
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

from app.core.middleware import ProcessTimeMiddleware, SecurityHeadersMiddleware
from app.core.rate_limit import LoginRateLimiter


def _app() -> FastAPI:
    app = FastAPI()
    app.add_middleware(ProcessTimeMiddleware)
    app.add_middleware(SecurityHeadersMiddleware)

    @app.get("/ping")
    def ping():
        return {"ok": True}

    @app.get("/docs-like")
    def docs_like():
        return {"ok": True}

    return app


def test_security_headers_present():
    r = TestClient(_app()).get("/ping")
    assert r.headers["x-content-type-options"] == "nosniff"
    assert r.headers["x-frame-options"] == "DENY"
    assert "referrer-policy" in r.headers
    assert "permissions-policy" in r.headers
    assert "content-security-policy" in r.headers


def test_hsts_only_over_https():
    client = TestClient(_app())
    assert "strict-transport-security" not in client.get("/ping").headers
    r = client.get("/ping", headers={"X-Forwarded-Proto": "https"})
    assert "strict-transport-security" in r.headers


def test_process_time_header():
    r = TestClient(_app()).get("/ping")
    assert r.headers["x-process-time"].endswith("ms")


class _Req:
    """Minimal stand-in for fastapi.Request."""
    def __init__(self, ip="1.2.3.4", fwd=None):
        self.headers = {"x-forwarded-for": fwd} if fwd else {}
        self.client = type("C", (), {"host": ip})()


def test_limiter_locks_after_max_failures_then_resets():
    lim = LoginRateLimiter(max_attempts=3, window_seconds=60)
    req = _Req()
    for _ in range(3):
        lim.check(req, "a@b.c")
        lim.record_failure(req, "a@b.c")
    with pytest.raises(HTTPException) as exc:
        lim.check(req, "a@b.c")
    assert exc.value.status_code == 429
    assert "Retry-After" in exc.value.headers

    lim.reset(req, "a@b.c")
    lim.check(req, "a@b.c")          # no longer locked


def test_limiter_is_scoped_per_ip_and_email():
    lim = LoginRateLimiter(max_attempts=1, window_seconds=60)
    lim.record_failure(_Req("1.1.1.1"), "a@b.c")
    lim.check(_Req("2.2.2.2"), "a@b.c")          # different IP — fine
    lim.check(_Req("1.1.1.1"), "other@b.c")      # different email — fine
    with pytest.raises(HTTPException):
        lim.check(_Req("1.1.1.1"), "A@B.C")      # same ip, email is case-insensitive


def test_limiter_disabled_when_zero():
    lim = LoginRateLimiter(max_attempts=0, window_seconds=60)
    for _ in range(50):
        lim.record_failure(_Req(), "a@b.c")
    lim.check(_Req(), "a@b.c")


# ── WebSocket auth ───────────────────────────────────────────────────────────
def test_ws_auth_rejects_missing_and_garbage_tokens():
    from app.core.ws_auth import authenticate_ws_token
    assert authenticate_ws_token(None) is None
    assert authenticate_ws_token("") is None
    assert authenticate_ws_token("not.a.jwt") is None


def test_ws_auth_accepts_valid_token_and_rejects_tampered():
    from app.core.security import create_access_token
    from app.core.ws_auth import authenticate_ws_token
    token = create_access_token("user-1", "ADMIN")
    payload = authenticate_ws_token(token)
    assert payload and payload["sub"] == "user-1"
    assert authenticate_ws_token(token[:-3] + "abc") is None
