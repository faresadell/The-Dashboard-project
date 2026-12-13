"""A scan whose scanner never ran must not look like a clean scan.

Regression for the state where nmap was missing, the scan still finished
COMPLETED with zero findings, and the only trace was an agent-log line.
"""
from app.models.scan import Scan, ScanStatus


def _scan(**kw):
    return Scan(id="s1", scan_type="quick", target_url="localhost", **kw)


def test_completed_scan_without_tool_errors_is_not_partial():
    scan = _scan(status=ScanStatus.COMPLETED)
    assert scan.partial is False
    assert scan.tool_errors == []


def test_partial_scan_is_flagged():
    scan = _scan(
        status=ScanStatus.COMPLETED,
        failure_reason="partial:nuclei",
        configuration={"tool_errors": [{"tool": "nuclei", "error": "nuclei binary not found"}]},
    )
    assert scan.partial is True
    assert scan.tool_errors == ["nuclei: nuclei binary not found"]


def test_failed_scan_keeps_its_reason():
    scan = _scan(
        status=ScanStatus.FAILED,
        failure_reason="tool_unavailable:nmap",
        configuration={"tool_errors": [{"tool": "nmap", "error": "nmap binary not found on PATH"}]},
    )
    assert scan.partial is False
    assert scan.status == ScanStatus.FAILED
    assert "nmap" in scan.tool_errors[0]


def test_tool_errors_tolerates_missing_configuration():
    assert _scan(status=ScanStatus.COMPLETED).tool_errors == []
