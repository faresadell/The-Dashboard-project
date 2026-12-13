"""
Integration tests for GET /api/v1/findings/
"""
import uuid

import allure
import pytest

from app.models.scan import (
    Finding, FindingStatus, SeverityLevel,
    Target, Scan, ScanStatus, Vulnerability, VulnStatus,
)


# ── Seed helpers ──────────────────────────────────────────────────────────────

def _seed_finding(db, title="Test Finding", severity=SeverityLevel.HIGH,
                  status=FindingStatus.OPEN, control_tags=None, vuln_type="sqli"):
    f = Finding(
        id=str(uuid.uuid4()),
        fingerprint=str(uuid.uuid4()),
        title=title,
        vuln_type=vuln_type,
        severity=severity,
        status=status,
        control_tags=control_tags or {},
        first_seen=None,
        last_seen=None,
    )
    db.add(f)
    db.flush()
    return f


def _seed_finding_with_scan(db, control_tags=None):
    """Create a Target → Scan → Vulnerability → Finding chain."""
    target = Target(id=str(uuid.uuid4()), name="T", base_url="http://t.local")
    scan = Scan(
        id=str(uuid.uuid4()),
        target_id=target.id,
        target_url="http://t.local",
        status=ScanStatus.COMPLETED,
    )
    db.add(target)
    db.add(scan)
    db.flush()

    finding = _seed_finding(db, control_tags=control_tags)

    vuln = Vulnerability(
        id=str(uuid.uuid4()),
        scan_id=scan.id,
        type="sqli",
        url="http://t.local/path",
        description="desc",
        severity=SeverityLevel.HIGH,
        status=VulnStatus.OPEN,
        title="Vuln",
        host="10.0.0.1",
        finding_id=finding.id,
    )
    db.add(vuln)
    db.commit()
    return scan.id, finding


# ── Auth gate ─────────────────────────────────────────────────────────────────

@allure.epic("API")
@allure.feature("Findings API")
@allure.story("Authentication")
@allure.title("Unauthenticated request to findings list is rejected")
@allure.severity(allure.severity_level.BLOCKER)
def test_findings_requires_auth(client):
    r = client.get("/api/v1/findings/")
    assert r.status_code in (401, 403)


# ── Basic list ────────────────────────────────────────────────────────────────

@allure.epic("API")
@allure.feature("Findings API")
@allure.story("List Findings")
@allure.title("Findings list returns paginated envelope with items and total")
@allure.severity(allure.severity_level.CRITICAL)
def test_findings_returns_envelope(client, admin_headers, db_session):
    _seed_finding(db_session)
    r = client.get("/api/v1/findings/", headers=admin_headers)
    assert r.status_code == 200
    body = r.json()
    assert "items" in body
    assert "total" in body
    assert isinstance(body["items"], list)


@allure.epic("API")
@allure.feature("Findings API")
@allure.story("Authorization")
@allure.title("Analyst role can access findings list")
@allure.severity(allure.severity_level.NORMAL)
def test_findings_list_analyst_can_access(client, analyst_headers):
    r = client.get("/api/v1/findings/", headers=analyst_headers)
    assert r.status_code == 200


@allure.epic("API")
@allure.feature("Findings API")
@allure.story("Authorization")
@allure.title("Viewer role can access findings list")
@allure.severity(allure.severity_level.NORMAL)
def test_findings_list_viewer_can_access(client, viewer_headers):
    r = client.get("/api/v1/findings/", headers=viewer_headers)
    assert r.status_code == 200


# ── Filter by status ──────────────────────────────────────────────────────────

@allure.epic("API")
@allure.feature("Findings API")
@allure.story("Filtering")
@allure.title("Filter by status=open returns only open findings")
@allure.severity(allure.severity_level.NORMAL)
def test_filter_by_status_open(client, admin_headers, db_session):
    _seed_finding(db_session, title="Open Finding", status=FindingStatus.OPEN)
    _seed_finding(db_session, title="Fixed Finding", status=FindingStatus.FIXED)
    r = client.get("/api/v1/findings/?status=open", headers=admin_headers)
    assert r.status_code == 200
    for item in r.json()["items"]:
        assert "open" in item["status"].lower()


@allure.epic("API")
@allure.feature("Findings API")
@allure.story("Filtering")
@allure.title("Filter by status=fixed returns only fixed findings")
@allure.severity(allure.severity_level.NORMAL)
def test_filter_by_status_fixed(client, admin_headers, db_session):
    _seed_finding(db_session, title="Fixed One", status=FindingStatus.FIXED)
    r = client.get("/api/v1/findings/?status=fixed", headers=admin_headers)
    assert r.status_code == 200
    for item in r.json()["items"]:
        assert "fixed" in item["status"].lower()


@allure.epic("API")
@allure.feature("Findings API")
@allure.story("Filtering")
@allure.title("Invalid status value returns 422 Unprocessable Entity")
@allure.severity(allure.severity_level.NORMAL)
def test_invalid_status_returns_422(client, admin_headers):
    r = client.get("/api/v1/findings/?status=banana", headers=admin_headers)
    assert r.status_code == 422


# ── Filter by scan_id ─────────────────────────────────────────────────────────

@allure.epic("API")
@allure.feature("Findings API")
@allure.story("Filtering")
@allure.title("Filter by scan_id returns findings linked to that scan")
@allure.severity(allure.severity_level.NORMAL)
def test_filter_by_scan_id(client, admin_headers, db_session):
    scan_id, finding = _seed_finding_with_scan(db_session)
    r = client.get(f"/api/v1/findings/?scan_id={scan_id}", headers=admin_headers)
    assert r.status_code == 200
    body = r.json()
    ids = [item["id"] for item in body["items"]]
    assert finding.id in ids


@allure.epic("API")
@allure.feature("Findings API")
@allure.story("Filtering")
@allure.title("Filter by non-existent scan_id returns empty list")
@allure.severity(allure.severity_level.NORMAL)
def test_filter_by_nonexistent_scan_id_returns_empty(client, admin_headers):
    fake_id = str(uuid.uuid4())
    r = client.get(f"/api/v1/findings/?scan_id={fake_id}", headers=admin_headers)
    assert r.status_code == 200
    assert r.json()["items"] == []


# ── Filter by framework + control ─────────────────────────────────────────────

@allure.epic("API")
@allure.feature("Findings API")
@allure.story("Framework Filtering")
@allure.title("Filter by framework and control returns matching findings")
@allure.severity(allure.severity_level.NORMAL)
def test_filter_by_framework_and_control(client, admin_headers, db_session):
    tags = {"iso27001_annex_a": "A.12.6.1"}
    _seed_finding(db_session, title="ISO Finding", control_tags=tags)
    r = client.get("/api/v1/findings/?framework=iso27001&control=A.12.6.1", headers=admin_headers)
    assert r.status_code == 200


@allure.epic("API")
@allure.feature("Findings API")
@allure.story("Framework Filtering")
@allure.title("Providing framework without control returns 400")
@allure.severity(allure.severity_level.NORMAL)
def test_framework_without_control_returns_400(client, admin_headers):
    r = client.get("/api/v1/findings/?framework=iso27001", headers=admin_headers)
    assert r.status_code == 400


@allure.epic("API")
@allure.feature("Findings API")
@allure.story("Framework Filtering")
@allure.title("Providing control without framework returns 400")
@allure.severity(allure.severity_level.NORMAL)
def test_control_without_framework_returns_400(client, admin_headers):
    r = client.get("/api/v1/findings/?control=A.12.6.1", headers=admin_headers)
    assert r.status_code == 400


@allure.epic("API")
@allure.feature("Findings API")
@allure.story("Framework Filtering")
@allure.title("Unknown framework name returns 400")
@allure.severity(allure.severity_level.NORMAL)
def test_unknown_framework_returns_400(client, admin_headers):
    r = client.get("/api/v1/findings/?framework=unknown_fw&control=X.1", headers=admin_headers)
    assert r.status_code == 400


@allure.epic("API")
@allure.feature("Findings API")
@allure.story("Framework Filtering")
@allure.title("Framework alias (owasp) resolves to canonical key")
@allure.severity(allure.severity_level.NORMAL)
def test_framework_aliases_work(client, admin_headers, db_session):
    tags = {"owasp_top10": "A03:2021"}
    _seed_finding(db_session, title="OWASP Finding", control_tags=tags)
    r = client.get("/api/v1/findings/?framework=owasp&control=A03:2021", headers=admin_headers)
    assert r.status_code == 200


# ── Pagination ────────────────────────────────────────────────────────────────

@allure.epic("API")
@allure.feature("Findings API")
@allure.story("Pagination")
@allure.title("limit parameter restricts the number of items returned")
@allure.severity(allure.severity_level.NORMAL)
def test_limit_respected(client, admin_headers, db_session):
    for i in range(5):
        _seed_finding(db_session, title=f"F{i}")
    r = client.get("/api/v1/findings/?limit=2", headers=admin_headers)
    assert r.status_code == 200
    assert len(r.json()["items"]) <= 2


@allure.epic("API")
@allure.feature("Findings API")
@allure.story("Pagination")
@allure.title("offset parameter skips the correct number of items")
@allure.severity(allure.severity_level.NORMAL)
def test_offset_works(client, admin_headers, db_session):
    for i in range(4):
        _seed_finding(db_session, title=f"Paged{i}")
    r0 = client.get("/api/v1/findings/?limit=2&offset=0", headers=admin_headers)
    r1 = client.get("/api/v1/findings/?limit=2&offset=2", headers=admin_headers)
    ids0 = {i["id"] for i in r0.json()["items"]}
    ids1 = {i["id"] for i in r1.json()["items"]}
    assert ids0.isdisjoint(ids1)


# ── Enum serialization ────────────────────────────────────────────────────────
# Regression: severity/status used to come back as the enum repr
# ("SeverityLevel.HIGH" / "FindingStatus.OPEN") because the endpoint called
# str() on the column instead of reading the stored value.

@allure.epic("API")
@allure.feature("Findings API")
@allure.story("Response Shape")
@allure.title("severity and status are plain values, not enum reprs")
@allure.severity(allure.severity_level.CRITICAL)
def test_enum_fields_are_plain_values(client, admin_headers, db_session):
    _seed_finding(db_session, title="Enum Shape", severity=SeverityLevel.HIGH,
                  status=FindingStatus.OPEN)
    r = client.get("/api/v1/findings/", headers=admin_headers)
    assert r.status_code == 200
    item = next(i for i in r.json()["items"] if i["title"] == "Enum Shape")
    assert item["severity"] == "high"
    assert item["status"] == "open"
    assert "SeverityLevel" not in item["severity"]
    assert "FindingStatus" not in item["status"]


@allure.epic("API")
@allure.feature("Findings API")
@allure.story("Response Shape")
@allure.title("Every SeverityLevel serializes to its own value")
@allure.severity(allure.severity_level.NORMAL)
@pytest.mark.parametrize("severity", list(SeverityLevel), ids=lambda s: s.value)
def test_each_severity_serializes_to_value(client, admin_headers, db_session, severity):
    title = f"Severity {severity.value}"
    _seed_finding(db_session, title=title, severity=severity)
    r = client.get("/api/v1/findings/", headers=admin_headers)
    assert r.status_code == 200
    item = next(i for i in r.json()["items"] if i["title"] == title)
    assert item["severity"] == severity.value


@allure.epic("API")
@allure.feature("Findings API")
@allure.story("Response Shape")
@allure.title("Every FindingStatus serializes to its own value")
@allure.severity(allure.severity_level.NORMAL)
@pytest.mark.parametrize("status", list(FindingStatus), ids=lambda s: s.value)
def test_each_status_serializes_to_value(client, admin_headers, db_session, status):
    title = f"Status {status.value}"
    _seed_finding(db_session, title=title, status=status)
    r = client.get("/api/v1/findings/", headers=admin_headers)
    assert r.status_code == 200
    item = next(i for i in r.json()["items"] if i["title"] == title)
    assert item["status"] == status.value


@allure.epic("API")
@allure.feature("Findings API")
@allure.story("Response Shape")
@allure.title("_plain_enum leaves None and plain strings untouched")
@allure.severity(allure.severity_level.MINOR)
def test_plain_enum_helper_passes_non_enums_through():
    from app.api.v1.endpoints.findings import _plain_enum
    assert _plain_enum(None) is None
    assert _plain_enum("open") == "open"
    assert _plain_enum(SeverityLevel.CRITICAL) == "critical"
