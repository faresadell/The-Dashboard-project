"""Regression: the executive summary must count enum severities.

ORM rows carry ``SeverityLevel`` members, not plain strings. Comparing them to
'HIGH'/'CRITICAL' silently matched nothing, so a scan with 8 critical and 15
high findings was summarised as "0 are high/critical severity".
"""
from types import SimpleNamespace

from app.models.scan import SeverityLevel
from app.services.ai_advisor import AIAdvisor


def _scan(severities):
    vulns = [SimpleNamespace(severity=s) for s in severities]
    return SimpleNamespace(target_url="https://example.test", risk_score=62.0, vulnerabilities=vulns)


def test_demo_report_counts_enum_severities():
    scan = _scan([
        SeverityLevel.CRITICAL, SeverityLevel.CRITICAL,
        SeverityLevel.HIGH,
        SeverityLevel.MEDIUM, SeverityLevel.LOW,
    ])
    text = AIAdvisor()._demo_report(scan)
    assert "**5** issues" in text
    assert "**3** are high/critical severity" in text


def test_demo_report_counts_string_severities():
    scan = _scan(["critical", "high", "low"])
    text = AIAdvisor()._demo_report(scan)
    assert "**3** issues" in text
    assert "**2** are high/critical severity" in text


def test_demo_report_with_no_high_findings():
    scan = _scan([SeverityLevel.MEDIUM, SeverityLevel.LOW])
    text = AIAdvisor()._demo_report(scan)
    assert "**0** are high/critical severity" in text
