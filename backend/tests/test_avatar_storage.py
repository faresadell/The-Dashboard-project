"""Regression tests for avatar upload directory resolution.

``app.main`` used to create ``/app/uploads/avatars`` unconditionally at import
time. On any machine without a writable ``/app`` — the GitHub Actions runner
included — the import raised ``PermissionError: [Errno 13] Permission denied:
'/app'``, so the whole backend test run died while loading conftest, before a
single test was collected. These tests pin the resolution order that replaced
it: env override, then the in-image path when /app exists, then the checkout.
"""
import tempfile
from pathlib import Path

import allure
import pytest
from app.core import storage


@pytest.fixture(autouse=True)
def _no_override(monkeypatch):
    monkeypatch.delenv(storage.ENV_VAR, raising=False)


def _paths(tmp_path: Path):
    return (
        tmp_path / "app" / "uploads" / "avatars",
        tmp_path / "checkout" / "uploads" / "avatars",
    )


@allure.epic("API")
@allure.feature("Avatar Storage")
@allure.story("Directory resolution")
@allure.title("AVATAR_UPLOAD_DIR is honoured verbatim and created on demand")
def test_env_override_wins(tmp_path, monkeypatch):
    target = tmp_path / "custom" / "avatars"
    monkeypatch.setenv(storage.ENV_VAR, str(target))

    resolved = storage.resolve_avatar_dir(*_paths(tmp_path))

    assert resolved == target
    assert target.is_dir()


@allure.title("Without /app the checkout directory is used and created")
def test_falls_back_to_checkout_when_container_root_missing(tmp_path):
    container_default, checkout_default = _paths(tmp_path)

    resolved = storage.resolve_avatar_dir(container_default, checkout_default)

    assert resolved == checkout_default
    assert checkout_default.is_dir()
    assert not container_default.exists()


@allure.title("The in-image path is kept when /app exists (production unchanged)")
def test_container_path_kept_when_app_exists(tmp_path):
    container_default, checkout_default = _paths(tmp_path)
    (tmp_path / "app").mkdir()

    resolved = storage.resolve_avatar_dir(container_default, checkout_default)

    assert resolved == container_default
    assert container_default.is_dir()
    assert not checkout_default.exists()


@allure.title("An unwritable checkout falls back to the temp directory")
def test_unwritable_checkout_falls_back_to_temp(tmp_path):
    container_default, _ = _paths(tmp_path)
    blocker = tmp_path / "blocker"
    blocker.write_text("a file where a directory would have to be")
    checkout_default = blocker / "uploads" / "avatars"

    resolved = storage.resolve_avatar_dir(container_default, checkout_default)

    assert resolved == Path(tempfile.gettempdir()) / "osc-uploads" / "avatars"
    assert resolved.is_dir()


@allure.title("Default resolution is writable without AVATAR_UPLOAD_DIR set")
def test_default_resolution_is_writable():
    resolved = storage.resolve_avatar_dir()

    assert resolved.is_dir()
    probe = resolved / ".write-probe"
    probe.write_text("ok")
    probe.unlink()
    if not Path("/app").is_dir():
        assert not str(resolved).startswith("/app")


@allure.title("app.main mounts avatars from the same directory the endpoints write to")
def test_app_mounts_resolved_directory():
    from app.api.v1.endpoints import auth as auth_mod
    from app.core.config import settings
    from app.main import _AVATAR_DIR, app

    assert _AVATAR_DIR == auth_mod.AVATAR_DIR
    assert f"{settings.API_V1_STR}/avatars" in {getattr(r, "path", None) for r in app.routes}
