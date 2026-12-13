"""
Regression tests for three defects found while running the app on SQLite:

1. POST /scans/ai committed the scan row but the Celery AI pipeline died with
   MissingGreenlet because `scan.target` was lazy-loaded on an async session.
2. GET /dashboard/exposure-trend returned 500 on SQLite: casting created_at to
   Date fed SQLAlchemy's date processor a value it rejects.
3. The AI insight prose interpolated the raw enum ("severitylevel.critical")
   instead of an English severity label.
"""
from __future__ import annotations

import asyncio
from datetime import datetime, timedelta
from types import SimpleNamespace

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import Base
from app.models.scan import Scan, ScanStatus, SeverityLevel, Target, Vulnerability
from app.services.ai_advisor import AIAdvisor


# ── 1. AI pipeline eager-loads Scan.target ───────────────────────────────────

def test_ai_pipeline_runs_without_missing_greenlet(tmp_path, monkeypatch):
    db_path = tmp_path / "ai_pipeline.db"
    monkeypatch.setattr(settings, "DATABASE_URL", f"sqlite:///{db_path}")

    engine = create_engine(f"sqlite:///{db_path}")
    Base.metadata.create_all(engine)
    with Session(engine) as s:
        target = Target(name="lab", base_url="http://lab.local",
                        auth_credentials={"user": "u", "pass": "p"})
        s.add(target)
        s.commit()
        scan = Scan(target_id=target.id, target_url="http://lab.local",
                    scan_type="full", configuration={}, status=ScanStatus.QUEUED)
        s.add(scan)
        s.commit()
        scan_id = scan.id
    engine.dispose()

    import app.services.agent_orchestrator as orch_module

    calls = {}

    class FakeOrchestrator:
        def __init__(self, scan_id_arg, db):
            calls["scan_id"] = scan_id_arg

        async def run_full_scan(self, target_url, auth_credentials):
            calls["target_url"] = target_url
            calls["auth_credentials"] = auth_credentials

    monkeypatch.setattr(orch_module, "AgentOrchestrator", FakeOrchestrator)

    from app.services.scan_tasks import _run_ai_pipeline

    asyncio.run(_run_ai_pipeline(scan_id))

    assert calls["scan_id"] == scan_id
    assert calls["target_url"] == "http://lab.local"
    assert calls["auth_credentials"] == {"user": "u", "pass": "p"}


# ── 2. Exposure trend works on SQLite ────────────────────────────────────────

def test_exposure_trend_returns_daily_counts_on_sqlite(client, db_session, admin_headers):
    baseline = sum(
        item["count"]
        for item in client.get("/api/v1/dashboard/exposure-trend", headers=admin_headers).json()
    )

    today = datetime.utcnow()
    days_back = (1, 2, 5)
    seeded = [
        Vulnerability(
            scan_id="00000000-0000-0000-0000-000000000000",
            url="http://lab.local/x",
            severity=SeverityLevel.HIGH,
            created_at=today - timedelta(days=days),
        )
        for days in days_back
    ]
    db_session.add_all(seeded)
    db_session.commit()

    try:
        r = client.get("/api/v1/dashboard/exposure-trend", headers=admin_headers)
        assert r.status_code == 200, r.text
    finally:
        for row in seeded:
            db_session.delete(row)
        db_session.commit()

    trend = r.json()
    assert len(trend) == 14
    assert all({"date", "count"} == set(point) for point in trend)
    assert sum(point["count"] for point in trend) == baseline + len(days_back)

    expected_labels = {
        (today - timedelta(days=d)).strftime("%d %b") for d in days_back
    }
    returned = {point["date"]: point["count"] for point in trend}
    for label in expected_labels:
        assert returned.get(label, 0) >= 1


# ── 3. AI insight prose never leaks the enum ─────────────────────────────────

def test_demo_vuln_insight_uses_plain_severity_label():
    advisor = AIAdvisor()
    advisor.model = None  # force the deterministic demo path

    vuln = SimpleNamespace(
        title="Open SSH Port",
        severity=SeverityLevel.CRITICAL,
        host="10.0.0.5",
        url=None,
    )
    insight = advisor.generate_vuln_insight(vuln)
    text = insight["attack_scenario"]

    assert "severitylevel" not in text.lower()
    assert "SeverityLevel." not in text
    assert "critical-severity" in text


@pytest.mark.parametrize("raw,expected", [
    (SeverityLevel.HIGH, "high"),
    ("HIGH", "high"),
    (None, "unknown"),
    ("", "unknown"),
])
def test_severity_label_helper(raw, expected):
    from app.services.ai_advisor import _severity_label

    assert _severity_label(raw) == expected
