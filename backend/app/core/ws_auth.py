"""WebSocket authentication helper.

Browsers cannot set an Authorization header on a WebSocket handshake, so the
client passes its JWT as `?token=<jwt>`. The token is validated with the same
secret/algorithm as the REST API.
"""
from __future__ import annotations

from typing import Optional

from jose import JWTError

from app.core.security import decode_token


def authenticate_ws_token(token: Optional[str]) -> Optional[dict]:
    """Return the JWT payload if `token` is valid and unexpired, else None."""
    if not token:
        return None
    try:
        payload = decode_token(token)
    except JWTError:
        return None
    return payload if payload.get("sub") else None
