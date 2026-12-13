"""
The AI brief must report where its text came from.

The finding drawer labels the section from this data: only ``source ==
"gemini"`` may be presented as model output. The fixed-rule fallback is real
text, but no model wrote it, so it reports itself as heuristic and names why.
"""
import types

from app.services.ai_advisor import AIAdvisor


class _Vuln:
    title = "Missing Security Headers (X-Frame-Options, CSP)"
    severity = "low"
    cvss_score = 3.7
    url = "http://10.10.10.26:8081/"
    host = "10.10.10.26"
    service = "http"
    port = 8081
    cve_id = None
    parameter = None
    description = "HTTP responses lack X-Frame-Options, Content-Security-Policy, and X-Content-Type-Options headers."


def _advisor_without_model():
    advisor = AIAdvisor()
    advisor.model = None
    return advisor


def test_no_model_reports_heuristic_and_names_the_reason():
    insight = _advisor_without_model().generate_vuln_insight(_Vuln())
    assert insight["source"] == "heuristic"
    assert insight["reason"] == "no_api_key"
    assert insight["model"] is None
    assert insight["attack_scenario"]
    assert len(insight["remediation_steps"]) >= 3


def test_model_output_is_labelled_gemini(monkeypatch):
    advisor = AIAdvisor()
    advisor.model = "gemini-2.0-flash"

    payload = (
        '{"attack_scenario": "s", "business_impact": "b", '
        '"remediation_steps": ["one"], "detection_advice": "d", "verify_fix": "v"}'
    )
    fake_models = types.SimpleNamespace(
        generate_content=lambda model, contents: types.SimpleNamespace(text=payload)
    )
    advisor._client = types.SimpleNamespace(models=fake_models)

    insight = advisor.generate_vuln_insight(_Vuln())
    assert insight["source"] == "gemini"
    assert insight["model"] == "gemini-2.0-flash"
    assert insight["reason"] is None
    assert insight["attack_scenario"] == "s"


def test_quota_failure_reports_heuristic_with_rate_limit_reason():
    advisor = AIAdvisor()
    advisor.model = "gemini-2.0-flash"

    def boom(model, contents):
        raise RuntimeError("429 RESOURCE_EXHAUSTED: quota exceeded")

    advisor._client = types.SimpleNamespace(models=types.SimpleNamespace(generate_content=boom))
    insight = advisor.generate_vuln_insight(_Vuln())
    assert insight["source"] == "heuristic"
    assert insight["reason"] == "rate_limited"


def test_other_model_failure_reports_heuristic_with_model_error_reason():
    advisor = AIAdvisor()
    advisor.model = "gemini-2.0-flash"

    def boom(model, contents):
        raise RuntimeError("connection reset by peer")

    advisor._client = types.SimpleNamespace(models=types.SimpleNamespace(generate_content=boom))
    insight = advisor.generate_vuln_insight(_Vuln())
    assert insight["source"] == "heuristic"
    assert insight["reason"] == "model_error"
