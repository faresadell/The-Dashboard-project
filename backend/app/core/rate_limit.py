"""
Brute-force protection for the login endpoint.

A sliding window of *failed* attempts is kept per (client IP, e-mail). Once the
budget is spent the endpoint answers 429 with a Retry-After header until the
oldest failure ages out. A successful login clears the counter.

This is an in-process limiter — fine for a single API container (the project's
default deployment). If the API is ever scaled horizontally, swap the dict for
a Redis INCR/EXPIRE pair; the public interface below will not change.
"""
from __future__ import annotations

import threading
import time
from collections import defaultdict, deque
from typing import Deque, Dict, Tuple

from fastapi import HTTPException, Request, status

from app.core.config import settings


class LoginRateLimiter:
    def __init__(self, max_attempts: int, window_seconds: int):
        self.max_attempts = max_attempts
        self.window = window_seconds
        self._failures: Dict[Tuple[str, str], Deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    @staticmethod
    def _key(request: Request, email: str) -> Tuple[str, str]:
        # Honour the first hop of X-Forwarded-For (Caddy/nginx sit in front).
        fwd = request.headers.get("x-forwarded-for", "")
        ip = fwd.split(",")[0].strip() if fwd else (request.client.host if request.client else "unknown")
        return ip, (email or "").strip().lower()

    def _prune(self, bucket: Deque[float], now: float) -> None:
        while bucket and now - bucket[0] > self.window:
            bucket.popleft()

    def check(self, request: Request, email: str) -> None:
        """Raise 429 if this (ip, email) is currently locked out."""
        if self.max_attempts <= 0:          # 0 disables the limiter
            return
        key, now = self._key(request, email), time.monotonic()
        with self._lock:
            bucket = self._failures[key]
            self._prune(bucket, now)
            if len(bucket) >= self.max_attempts:
                retry_after = max(1, int(self.window - (now - bucket[0])))
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail=f"Too many failed login attempts. Try again in {retry_after // 60 + 1} min.",
                    headers={"Retry-After": str(retry_after)},
                )

    def record_failure(self, request: Request, email: str) -> None:
        if self.max_attempts <= 0:
            return
        key, now = self._key(request, email), time.monotonic()
        with self._lock:
            bucket = self._failures[key]
            self._prune(bucket, now)
            bucket.append(now)

    def reset(self, request: Request, email: str) -> None:
        with self._lock:
            self._failures.pop(self._key(request, email), None)

    def clear_all(self) -> None:
        with self._lock:
            self._failures.clear()


login_limiter = LoginRateLimiter(
    max_attempts=settings.LOGIN_MAX_ATTEMPTS,
    window_seconds=settings.LOGIN_WINDOW_SECONDS,
)
