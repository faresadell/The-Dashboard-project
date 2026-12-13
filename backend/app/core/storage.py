"""Filesystem locations for user-uploaded files.

Avatars live in ``/app/uploads/avatars`` inside the backend image: the image's
working directory is ``/app`` and docker-compose mounts the ``avatar_uploads``
named volume on that path, so the default is correct in production and must not
move.

That path only exists inside the image. In a plain checkout — a developer
machine or the GitHub Actions runner — ``/app`` does not exist and cannot be
created by an unprivileged user, so ``import app.main`` used to abort with
``PermissionError: [Errno 13] Permission denied: '/app'`` before a single test
could run. Outside the container the directory now falls back to
``backend/uploads/avatars`` inside the checkout, and to a directory under the
system temp directory when even that is read-only.

``AVATAR_UPLOAD_DIR`` overrides all of it and is used verbatim.
"""
from __future__ import annotations

import logging
import os
import tempfile
from pathlib import Path

logger = logging.getLogger(__name__)

ENV_VAR = "AVATAR_UPLOAD_DIR"

#: Where the backend image keeps avatars (WORKDIR /app + compose volume).
CONTAINER_AVATAR_DIR = Path("/app/uploads/avatars")

#: backend/app/core/storage.py -> backend/
BACKEND_DIR = Path(__file__).resolve().parents[2]

#: Fallback for a normal checkout: writable, gitignored, next to the code.
CHECKOUT_AVATAR_DIR = BACKEND_DIR / "uploads" / "avatars"


def _ensure(path: Path) -> Path:
    path.mkdir(parents=True, exist_ok=True)
    return path


def resolve_avatar_dir(
    container_default: Path | None = None,
    checkout_default: Path | None = None,
) -> Path:
    """Return the avatar upload directory, creating it if it does not exist.

    Order of preference: ``AVATAR_UPLOAD_DIR`` if set, then the in-image
    default when ``/app`` exists (i.e. we are running in the container), then
    the checkout-local directory, then the system temp directory.
    """
    override = os.environ.get(ENV_VAR)
    if override:
        # An explicit setting is an operator decision: create it or fail loudly.
        return _ensure(Path(override).expanduser())

    container_dir = container_default or CONTAINER_AVATAR_DIR
    if container_dir.parents[1].is_dir():  # /app
        # Same path production has always used.
        return _ensure(container_dir)

    checkout_dir = checkout_default or CHECKOUT_AVATAR_DIR
    try:
        return _ensure(checkout_dir)
    except OSError as exc:
        temp_dir = Path(tempfile.gettempdir()) / "osc-uploads" / "avatars"
        logger.warning(
            "Avatar directory %s is not writable (%s); using %s instead. "
            "Set %s to choose a durable location.",
            checkout_dir,
            exc,
            temp_dir,
            ENV_VAR,
        )
        return _ensure(temp_dir)
