"""The config health panel must name the database the app is actually using.

It used to hardcode "postgres" while the app was running on the SQLite
fallback, which reads as a working PostgreSQL connection that does not exist.
"""
import allure


@allure.epic("API")
@allure.feature("Configuration")
@allure.title("Config health labels the configured database engine")
def test_config_health_names_configured_database(client):
    r = client.get("/api/v1/config/health")
    assert r.status_code == 200
    integrations = r.json()["integrations"]

    assert "postgres" not in integrations or "sqlite" in integrations, (
        "health panel still claims postgres while running on another engine"
    )
    db_entries = [k for k in ("sqlite", "postgres", "postgresql", "mysql") if k in integrations]
    assert db_entries, f"no database entry in health payload: {sorted(integrations)}"
    assert integrations[db_entries[0]]["status"] in ("connected", "unreachable")
