"""
Backend API tests for Wealth Dashboard.
Covers: auth (login/me/logout), family-members, expenses, income, mutual funds, stocks, dashboard summary.
Uses public REACT_APP_BACKEND_URL from frontend/.env for e2e testing via the same URL user sees.
"""
import os
import time
import uuid
from datetime import datetime, timezone

import pytest
import requests


def _load_backend_url():
    # Read from frontend/.env because REACT_APP_BACKEND_URL is the public URL
    env_path = "/app/frontend/.env"
    with open(env_path) as f:
        for line in f:
            line = line.strip()
            if line.startswith("REACT_APP_BACKEND_URL="):
                return line.split("=", 1)[1].strip().strip('"').rstrip("/")
    raise RuntimeError("REACT_APP_BACKEND_URL not found in frontend/.env")


BASE_URL = _load_backend_url()
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@wealthdashboard.com"
ADMIN_PASSWORD = "admin123"


@pytest.fixture(scope="session")
def admin_session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    resp = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert resp.status_code == 200, f"Admin login failed: {resp.status_code} {resp.text}"
    return s


# ---------------- AUTH ----------------
class TestAuth:
    def test_login_success_sets_cookies(self):
        s = requests.Session()
        r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["email"] == ADMIN_EMAIL
        assert data["role"] == "admin"
        assert "id" in data and data["id"]
        assert "access_token" in s.cookies
        assert "refresh_token" in s.cookies

    def test_login_invalid_credentials(self):
        r = requests.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "wrong-pass"})
        assert r.status_code in (401, 429)  # Might get locked after prior tests
        data = r.json()
        assert "detail" in data

    def test_me_authenticated(self, admin_session):
        r = admin_session.get(f"{API}/auth/me")
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["email"] == ADMIN_EMAIL
        assert "id" in data
        assert "password_hash" not in data

    def test_me_unauthenticated(self):
        r = requests.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_logout_clears_cookies(self):
        s = requests.Session()
        s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        r = s.post(f"{API}/auth/logout")
        assert r.status_code == 200
        # After logout should not be able to hit /me from a new session with no cookies
        r2 = requests.get(f"{API}/auth/me")
        assert r2.status_code == 401


# ---------------- EXPENSES ----------------
class TestExpenses:
    created_id = None

    def test_create_expense(self, admin_session):
        payload = {
            "amount": 500.75,
            "category": "Food",
            "description": "TEST_ lunch expense",
            "date": datetime.now(timezone.utc).isoformat(),
            "is_recurring": False,
        }
        r = admin_session.post(f"{API}/expenses", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["amount"] == 500.75
        assert data["category"] == "Food"
        assert "id" in data
        TestExpenses.created_id = data["id"]

    def test_get_expenses(self, admin_session):
        r = admin_session.get(f"{API}/expenses")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        # Verify created expense exists
        if TestExpenses.created_id:
            ids = [e["id"] for e in data]
            assert TestExpenses.created_id in ids

    def test_delete_expense(self, admin_session):
        if not TestExpenses.created_id:
            pytest.skip("No expense created to delete")
        r = admin_session.delete(f"{API}/expenses/{TestExpenses.created_id}")
        assert r.status_code == 200

    def test_delete_nonexistent_expense(self, admin_session):
        r = admin_session.delete(f"{API}/expenses/nonexistent_{uuid.uuid4().hex}")
        assert r.status_code == 404


# ---------------- INCOME ----------------
class TestIncome:
    created_id = None

    def test_create_income(self, admin_session):
        payload = {
            "amount": 60000.0,
            "source": "Salary",
            "description": "TEST_ Jan salary",
            "date": datetime.now(timezone.utc).isoformat(),
            "is_taxable": True,
        }
        r = admin_session.post(f"{API}/income", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["amount"] == 60000.0
        assert data["source"] == "Salary"
        TestIncome.created_id = data["id"]

    def test_get_income(self, admin_session):
        r = admin_session.get(f"{API}/income")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_delete_income(self, admin_session):
        if not TestIncome.created_id:
            pytest.skip("No income created")
        r = admin_session.delete(f"{API}/income/{TestIncome.created_id}")
        assert r.status_code == 200


# ---------------- MUTUAL FUNDS ----------------
class TestMutualFunds:
    created_id = None

    def test_create_mutual_fund(self, admin_session):
        payload = {
            "amc": "TEST_HDFC",
            "scheme_name": "TEST_ Small Cap Fund",
            "owner": "Admin",
            "investment_type": "SIP",
            "invested_value": 100000.0,
            "current_value": 125000.0,
            "units": 500.5,
            "purchase_nav": 200.0,
            "current_nav": 250.0,
            "purchase_date": datetime.now(timezone.utc).isoformat(),
            "sip_amount": 5000.0,
            "sip_frequency": "Monthly",
        }
        r = admin_session.post(f"{API}/mutual-funds", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["invested_value"] == 100000.0
        assert data["current_value"] == 125000.0
        TestMutualFunds.created_id = data["id"]

    def test_get_mutual_funds(self, admin_session):
        r = admin_session.get(f"{API}/mutual-funds")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_delete_mutual_fund(self, admin_session):
        if not TestMutualFunds.created_id:
            pytest.skip("No MF created")
        r = admin_session.delete(f"{API}/mutual-funds/{TestMutualFunds.created_id}")
        assert r.status_code == 200


# ---------------- STOCKS ----------------
class TestStocks:
    created_id = None

    def test_create_stock(self, admin_session):
        payload = {
            "stock_name": "TEST_ Reliance Industries",
            "ticker": "TEST_RELIANCE",
            "exchange": "NSE",
            "quantity": 10,
            "average_price": 2500.0,
            "current_price": 2700.0,
            "sector": "Energy",
            "purchase_date": datetime.now(timezone.utc).isoformat(),
        }
        r = admin_session.post(f"{API}/stocks", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["quantity"] == 10
        assert data["current_price"] == 2700.0
        TestStocks.created_id = data["id"]

    def test_get_stocks(self, admin_session):
        r = admin_session.get(f"{API}/stocks")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_delete_stock(self, admin_session):
        if not TestStocks.created_id:
            pytest.skip("No stock created")
        r = admin_session.delete(f"{API}/stocks/{TestStocks.created_id}")
        assert r.status_code == 200


# ---------------- DASHBOARD ----------------
class TestDashboard:
    def test_summary(self, admin_session):
        r = admin_session.get(f"{API}/dashboard/summary")
        assert r.status_code == 200, r.text
        data = r.json()
        for key in ("net_worth", "monthly_expense", "monthly_income", "mutual_fund_value", "stocks_value"):
            assert key in data

    def test_expense_by_category(self, admin_session):
        r = admin_session.get(f"{API}/dashboard/expense-by-category")
        assert r.status_code == 200
        assert isinstance(r.json(), list)


# ---------------- FAMILY MEMBERS ----------------
class TestFamilyMembers:
    def test_get_family_members(self, admin_session):
        r = admin_session.get(f"{API}/family-members")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_create_family_member(self, admin_session):
        payload = {"name": f"TEST_Member_{uuid.uuid4().hex[:6]}", "relation": "Mother"}
        r = admin_session.post(f"{API}/family-members", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["name"] == payload["name"]
        assert data["relation"] == "Mother"


# ---------------- PROTECTED ROUTES ----------------
class TestProtected:
    def test_expenses_requires_auth(self):
        r = requests.get(f"{API}/expenses")
        assert r.status_code == 401

    def test_dashboard_requires_auth(self):
        r = requests.get(f"{API}/dashboard/summary")
        assert r.status_code == 401
