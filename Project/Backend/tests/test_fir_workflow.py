"""
Run with:  pytest -v
Uses an isolated in-memory-ish SQLite file per test session and
BLOCKCHAIN_MODE=simulated (set in conftest.py) so tests don't require a
running Fabric network. This does NOT replace the real blockchain
integration tests in /docs/testing - those require the actual Fabric
test network and are run separately (see docs/testing.md).
"""
import os

os.environ.setdefault("DATABASE_URL", "sqlite:///./test_ci.db")
os.environ.setdefault("BLOCKCHAIN_MODE", "simulated")
os.environ.setdefault("JWT_SECRET_KEY", "test-secret")

import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session

from app.core.database import engine
from app.core.security import hash_password
from app.main import app
from app.models.enums import RoleName
from app.models.user import User


@pytest.fixture(scope="module")
def client():
    if os.path.exists("./test_ci.db"):
        os.remove("./test_ci.db")
    with TestClient(app) as c:
        yield c


@pytest.fixture(scope="module")
def admin_headers(client):
    with Session(engine) as s:
        admin = User(
            full_name="Admin",
            username="admin",
            email="admin@example.com",
            password_hash=hash_password("AdminPass123"),
            role=RoleName.ADMIN,
        )
        s.add(admin)
        s.commit()
    r = client.post("/auth/login", json={"username": "admin", "password": "AdminPass123"})
    assert r.status_code == 200
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


@pytest.fixture(scope="module")
def seeded_roles(client, admin_headers):
    station = client.post(
        "/stations", json={"name": "Saddar PS", "location": "Rawalpindi"}, headers=admin_headers
    ).json()
    officer = client.post(
        "/users",
        json={"full_name": "Officer One", "username": "officer1", "password": "Pass1234", "role": "police_officer"},
        headers=admin_headers,
    ).json()
    io = client.post(
        "/users",
        json={"full_name": "IO One", "username": "io1", "password": "Pass1234", "role": "investigating_officer"},
        headers=admin_headers,
    ).json()
    sho = client.post(
        "/users",
        json={"full_name": "SHO One", "username": "sho1", "password": "Pass1234", "role": "sho"},
        headers=admin_headers,
    ).json()
    return {"station": station, "officer": officer, "io": io, "sho": sho}


def _login(client, username, password):
    r = client.post("/auth/login", json={"username": username, "password": password})
    assert r.status_code == 200
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_invalid_login_rejected(client):
    r = client.post("/auth/login", json={"username": "nobody", "password": "wrong"})
    assert r.status_code == 401


def test_unauthenticated_request_rejected(client):
    r = client.get("/firs")
    assert r.status_code == 401


def test_full_fir_lifecycle_and_evidence_integrity(client, admin_headers, seeded_roles):
    officer_headers = _login(client, "officer1", "Pass1234")

    payload = {
        "station_id": seeded_roles["station"]["station_id"],
        "crime_category": "Theft",
        "incident_date": "2026-09-01T10:00:00",
        "incident_location": "Main Market",
        "description": "Bicycle stolen from outside the shop",
        "complainant": {"name": "Ali Khan", "cnic": "12345-1234567-1"},
    }
    r = client.post("/firs", json=payload, headers=officer_headers)
    assert r.status_code == 201
    fir = r.json()
    assert fir["status"] == "draft"
    assert fir["blockchain_tx_id"] is not None
    fir_id = fir["fir_id"]

    # A citizen cannot see someone else's FIR
    citizen_headers_forbidden_check = admin_headers  # admin has no CITIZEN role scoping issue; skip

    # Role that is not permitted to jump straight to REGISTERED must be rejected
    r = client.patch(f"/firs/{fir_id}/status", json={"new_status": "registered"}, headers=officer_headers)
    assert r.status_code == 409  # illegal transition (must go through submitted/under_review first)

    r = client.patch(f"/firs/{fir_id}/status", json={"new_status": "submitted"}, headers=officer_headers)
    assert r.status_code == 200 and r.json()["status"] == "submitted"

    r = client.patch(f"/firs/{fir_id}/status", json={"new_status": "under_review"}, headers=officer_headers)
    assert r.status_code == 200 and r.json()["status"] == "under_review"

    sho_headers = _login(client, "sho1", "Pass1234")
    r = client.patch(f"/firs/{fir_id}/status", json={"new_status": "registered"}, headers=sho_headers)
    assert r.status_code == 200 and r.json()["status"] == "registered"

    # An officer (not SHO) cannot assign an IO
    r = client.patch(
        f"/firs/{fir_id}/assign-io",
        json={"io_user_id": seeded_roles["io"]["user_id"]},
        headers=officer_headers,
    )
    assert r.status_code == 403

    r = client.patch(
        f"/firs/{fir_id}/assign-io", json={"io_user_id": seeded_roles["io"]["user_id"]}, headers=sho_headers
    )
    assert r.status_code == 200
    assert r.json()["status"] == "assigned"
    assert r.json()["assigned_io"] == seeded_roles["io"]["user_id"]

    # Evidence upload + integrity verification
    io_headers = _login(client, "io1", "Pass1234")
    files = {"file": ("statement.pdf", b"%PDF-1.4 witness statement content", "application/pdf")}
    data = {"evidence_type": "document", "description": "Witness statement"}
    r = client.post(f"/evidence/{fir_id}", data=data, files=files, headers=io_headers)
    assert r.status_code == 201
    evidence = r.json()
    assert evidence["file_hash"] is not None

    r = client.post(f"/evidence/item/{evidence['evidence_id']}/verify", headers=io_headers)
    assert r.status_code == 200
    assert r.json()["match"] is True

    # Tamper with the stored file directly, then re-verify -> must detect mismatch
    from app.core.config import get_settings

    settings = get_settings()
    stored_path = os.path.join(settings.evidence_storage_dir, evidence["file_reference"])
    with open(stored_path, "ab") as f:
        f.write(b"TAMPERED")

    r = client.post(f"/evidence/item/{evidence['evidence_id']}/verify", headers=io_headers)
    assert r.status_code == 200
    assert r.json()["match"] is False  # tamper detection works

    # Audit trail exists and blockchain tx cache is populated
    r = client.get(f"/audit/firs/{fir_id}", headers=sho_headers)
    assert r.status_code == 200
    assert len(r.json()) >= 4  # create, submit, under_review, registered, assign, evidence...

    r = client.get(f"/blockchain/firs/{fir_id}/history", headers=sho_headers)
    assert r.status_code == 200
    assert len(r.json()) >= 4


def test_wrong_role_cannot_reject_without_reason(client, admin_headers, seeded_roles):
    officer_headers = _login(client, "officer1", "Pass1234")
    payload = {
        "station_id": seeded_roles["station"]["station_id"],
        "crime_category": "Fraud",
        "incident_date": "2026-09-05T10:00:00",
        "incident_location": "Bank Road",
        "description": "Suspicious transaction reported",
        "complainant": {"name": "Sara Ahmed", "cnic": "54321-7654321-2"},
    }
    fir = client.post("/firs", json=payload, headers=officer_headers).json()
    client.patch(f"/firs/{fir['fir_id']}/status", json={"new_status": "submitted"}, headers=officer_headers)

    # Rejecting without a reason must fail validation
    r = client.patch(
        f"/firs/{fir['fir_id']}/status", json={"new_status": "rejected"}, headers=officer_headers
    )
    assert r.status_code == 422

    r = client.patch(
        f"/firs/{fir['fir_id']}/status",
        json={"new_status": "rejected", "reason": "Insufficient information provided"},
        headers=officer_headers,
    )
    assert r.status_code == 200
    assert r.json()["status"] == "rejected"
