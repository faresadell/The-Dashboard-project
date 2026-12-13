"""
Tests for the Nuclei wrapper's finding normalisation.

Regression guard: Nuclei 3.11 returns ``info.classification.cve-id`` as a list
for templates that cover several CVEs. That list used to be written straight
into ``Vulnerability.cve_id``, which is a String column, so the insert raised
and the whole scan failed with it.
"""
from app.services.nuclei_wrapper import NucleiWrapper, normalise_cve_id


def _finding(cve_value):
    classification = {} if cve_value is _MISSING else {"cve-id": cve_value}
    return {
        "template-id": "CVE-2024-1234",
        "matched-at": "http://10.10.10.26:8081/",
        "info": {
            "name": "Sample CVE finding",
            "severity": "high",
            "description": "Synthetic finding used by the test suite.",
            "classification": classification,
        },
    }


_MISSING = object()


class _Wrapper(NucleiWrapper):
    """Wrapper without touching the filesystem or the nuclei binary."""

    def __init__(self):  # noqa: D401 - deliberately skips the parent's setup
        self.binary_path = "nuclei"


def test_cve_id_list_is_joined_into_one_string():
    finding = _Wrapper()._transform_finding(_finding(["CVE-2024-1234", "CVE-2024-5678"]))
    assert finding["cve_id"] == "CVE-2024-1234, CVE-2024-5678"
    assert isinstance(finding["cve_id"], str)


def test_single_cve_id_string_is_preserved():
    finding = _Wrapper()._transform_finding(_finding("CVE-2024-1234"))
    assert finding["cve_id"] == "CVE-2024-1234"


def test_single_item_list_is_still_a_string():
    finding = _Wrapper()._transform_finding(_finding(["CVE-2024-1234"]))
    assert finding["cve_id"] == "CVE-2024-1234"


def test_missing_cve_id_is_none():
    finding = _Wrapper()._transform_finding(_finding(_MISSING))
    assert finding["cve_id"] is None


def test_blank_and_none_entries_are_dropped():
    assert normalise_cve_id([None, "", "  ", "CVE-2024-1234"]) == "CVE-2024-1234"
    assert normalise_cve_id([]) is None
    assert normalise_cve_id("") is None
    assert normalise_cve_id(None) is None


def test_transform_still_produces_a_database_ready_row():
    """The joined value must fit the String column alongside the other fields."""
    finding = _Wrapper()._transform_finding(_finding(["CVE-2024-1234", "CVE-2024-5678"]))
    assert set(finding) >= {
        "type", "severity", "description", "cve_id", "url", "service",
        "template_id", "detected_by", "raw_request", "raw_response",
        "evidence_hash", "evidence",
    }
    assert finding["detected_by"] == "nuclei"
    assert finding["severity"] == "high"
