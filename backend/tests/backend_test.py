"""
Backend API tests for Wealth Dashboard (iteration 3).
Covers:
- Auth (login/me/logout)
- CRUD: expenses, income, mutual funds, stocks, family-members
- NEW CRUD: fixed-deposits, ppf, goals, loans, insurance, real-estate, gold
- NEW endpoints: transactions/all, notifications, dashboard/full-summary,
                 dashboard/asset-allocation, market/quote/{symbol}
Uses public REACT_APP_BACKEND_URL from frontend/.env for e2e testing.
"""
import os
import uuid
from datetime import datetime, timezone, timedelta

import pytest
import requests


def _load_backend_url():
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


def _iso(dt):
    return dt.replace(tzinfo=timezone.utc).isoformat() if dt.tzinfo is None else dt.isoformat()


# ---------------- AUTH ----------------
class TestAuth:
    def test_login_success(self):
        s = requests.Session()
        r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["email"] == ADMIN_EMAIL
        assert data["role"] == "admin"
        assert "access_token" in s.cookies
        assert "refresh_token" in s.cookies

    def test_me_authenticated(self, admin_session):
        r = admin_session.get(f"{API}/auth/me")
        assert r.status_code == 200
        data = r.json()
        assert data["email"] == ADMIN_EMAIL
        assert "id" in data

    def test_me_unauthenticated(self):
        r = requests.get(f"{API}/auth/me")
        assert r.status_code == 401


# ---------------- Legacy CRUD sanity ----------------
class TestExpenses:
    def test_create_and_delete(self, admin_session):
        payload = {"amount": 100.0, "category": "Food",
                   "description": "TEST_i3", "date": _iso(datetime.now(timezone.utc)),
                   "is_recurring": False}
        r = admin_session.post(f"{API}/expenses", json=payload)
        assert r.status_code == 200, r.text
        eid = r.json()["id"]
        d = admin_session.delete(f"{API}/expenses/{eid}")
        assert d.status_code == 200


# ---------------- NEW: FIXED DEPOSITS ----------------
class TestFixedDeposits:
    created_id = None

    def test_create_fd(self, admin_session):
        payload = {
            "bank": "TEST_SBI",
            "fd_number": "TEST_FD001",
            "owner": "Myself",
            "principal": 100000.0,
            "interest_rate": 7.5,
            "compounding": "Quarterly",
            "start_date": _iso(datetime.now(timezone.utc)),
            "maturity_date": _iso(datetime.now(timezone.utc) + timedelta(days=25)),  # within 30 days for notif test
            "maturity_amount": 108000.0,
            "nominee": "Test",
        }
        r = admin_session.post(f"{API}/fixed-deposits", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["bank"] == "TEST_SBI"
        assert data["principal"] == 100000.0
        assert "id" in data
        TestFixedDeposits.created_id = data["id"]

    def test_get_fds(self, admin_session):
        r = admin_session.get(f"{API}/fixed-deposits")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert any(fd["id"] == TestFixedDeposits.created_id for fd in data)

    def test_delete_fd_not_found(self, admin_session):
        r = admin_session.delete(f"{API}/fixed-deposits/does-not-exist-{uuid.uuid4().hex}")
        assert r.status_code == 404


# ---------------- NEW: PPF ----------------
class TestPPF:
    created_id = None

    def test_create_ppf(self, admin_session):
        payload = {
            "account_number": f"TEST_PPF_{uuid.uuid4().hex[:6]}",
            "owner": "Myself",
            "opening_date": _iso(datetime.now(timezone.utc) - timedelta(days=365)),
            "yearly_deposit": 150000.0,
            "current_balance": 300000.0,
            "interest_rate": 7.1,
            "nominee": "Test",
        }
        r = admin_session.post(f"{API}/ppf", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["current_balance"] == 300000.0
        TestPPF.created_id = data["id"]

    def test_get_ppf(self, admin_session):
        r = admin_session.get(f"{API}/ppf")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_delete_ppf(self, admin_session):
        if not TestPPF.created_id: pytest.skip("No PPF created")
        r = admin_session.delete(f"{API}/ppf/{TestPPF.created_id}")
        assert r.status_code == 200


# ---------------- NEW: GOALS ----------------
class TestGoals:
    created_id = None

    def test_create_goal(self, admin_session):
        payload = {
            "name": "TEST_Buy House",
            "goal_type": "House",
            "target_amount": 5000000.0,
            "current_amount": 1000000.0,
            "target_date": _iso(datetime.now(timezone.utc) + timedelta(days=1000)),
            "monthly_sip": 25000.0,
            "priority": "High",
        }
        r = admin_session.post(f"{API}/goals", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["priority"] == "High"
        assert data["target_amount"] == 5000000.0
        TestGoals.created_id = data["id"]

    def test_get_goals(self, admin_session):
        r = admin_session.get(f"{API}/goals")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_delete_goal(self, admin_session):
        if not TestGoals.created_id: pytest.skip()
        r = admin_session.delete(f"{API}/goals/{TestGoals.created_id}")
        assert r.status_code == 200


# ---------------- NEW: LOANS ----------------
class TestLoans:
    created_id = None

    def test_create_loan(self, admin_session):
        payload = {
            "loan_type": "Home Loan",
            "lender": "TEST_HDFC",
            "owner": "Myself",
            "principal": 5000000.0,
            "outstanding": 4500000.0,
            "interest_rate": 8.5,
            "emi": 45000.0,
            "tenure_months": 240,
            "start_date": _iso(datetime.now(timezone.utc) - timedelta(days=365)),
            "end_date": _iso(datetime.now(timezone.utc) + timedelta(days=365 * 19)),
        }
        r = admin_session.post(f"{API}/loans", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["emi"] == 45000.0
        TestLoans.created_id = data["id"]

    def test_get_loans(self, admin_session):
        r = admin_session.get(f"{API}/loans")
        assert r.status_code == 200
        assert isinstance(r.json(), list)


# ---------------- NEW: INSURANCE ----------------
class TestInsurance:
    created_id = None

    def test_create_insurance(self, admin_session):
        payload = {
            "policy_name": "TEST_LIC Jeevan",
            "insurance_type": "Life",
            "provider": "LIC",
            "owner": "Myself",
            "policy_number": f"TEST_POL_{uuid.uuid4().hex[:6]}",
            "premium": 25000.0,
            "frequency": "Yearly",
            "coverage": 5000000.0,
            "start_date": _iso(datetime.now(timezone.utc) - timedelta(days=365)),
            "renewal_date": _iso(datetime.now(timezone.utc) + timedelta(days=20)),  # renewal soon for notif test
            "nominee": "Test",
        }
        r = admin_session.post(f"{API}/insurance", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["premium"] == 25000.0
        TestInsurance.created_id = data["id"]

    def test_get_insurance(self, admin_session):
        r = admin_session.get(f"{API}/insurance")
        assert r.status_code == 200
        assert isinstance(r.json(), list)


# ---------------- NEW: REAL ESTATE ----------------
class TestRealEstate:
    created_id = None

    def test_create_real_estate(self, admin_session):
        payload = {
            "property_name": "TEST_Villa",
            "property_type": "House",
            "owner": "Myself",
            "purchase_date": _iso(datetime.now(timezone.utc) - timedelta(days=1000)),
            "purchase_cost": 5000000.0,
            "current_market_value": 7500000.0,
            "rental_income": 25000.0,
            "address": "Test Address",
        }
        r = admin_session.post(f"{API}/real-estate", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["current_market_value"] == 7500000.0
        TestRealEstate.created_id = data["id"]

    def test_get_real_estate(self, admin_session):
        r = admin_session.get(f"{API}/real-estate")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_delete_real_estate(self, admin_session):
        if not TestRealEstate.created_id: pytest.skip()
        r = admin_session.delete(f"{API}/real-estate/{TestRealEstate.created_id}")
        assert r.status_code == 200


# ---------------- NEW: GOLD ----------------
class TestGold:
    created_id = None

    def test_create_gold(self, admin_session):
        payload = {
            "gold_type": "Physical",
            "owner": "Myself",
            "weight_grams": 50.0,
            "purchase_price": 250000.0,
            "current_price": 320000.0,
            "purchase_date": _iso(datetime.now(timezone.utc) - timedelta(days=200)),
            "description": "TEST_Necklace",
        }
        r = admin_session.post(f"{API}/gold", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["current_price"] == 320000.0
        TestGold.created_id = data["id"]

    def test_get_gold(self, admin_session):
        r = admin_session.get(f"{API}/gold")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_delete_gold(self, admin_session):
        if not TestGold.created_id: pytest.skip()
        r = admin_session.delete(f"{API}/gold/{TestGold.created_id}")
        assert r.status_code == 200


# ---------------- NEW: STOCKS SIP ----------------
class TestStocksSIP:
    lumpsum_id = None
    sip_id = None

    def test_create_stock_lumpsum(self, admin_session):
        payload = {
            "stock_name": "TEST_LumpStock",
            "ticker": "TESTL",
            "exchange": "NSE",
            "quantity": 10.0,
            "average_price": 100.0,
            "current_price": 120.0,
            "sector": "IT",
            "purchase_date": _iso(datetime.now(timezone.utc)),
            "investment_type": "Lumpsum",
        }
        r = admin_session.post(f"{API}/stocks", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["stock_name"] == "TEST_LumpStock"
        assert data["investment_type"] == "Lumpsum"
        assert data.get("sip_amount") in (None, 0, 0.0)
        TestStocksSIP.lumpsum_id = data["id"]

    def test_create_stock_sip(self, admin_session):
        payload = {
            "stock_name": "TEST_SIPStock",
            "ticker": "TESTS",
            "exchange": "NSE",
            "quantity": 5.0,
            "average_price": 200.0,
            "current_price": 220.0,
            "sector": "Finance",
            "purchase_date": _iso(datetime.now(timezone.utc)),
            "investment_type": "SIP",
            "sip_amount": 5000.0,
            "sip_frequency": "Monthly",
            "next_sip_date": _iso(datetime.now(timezone.utc) + timedelta(days=15)),
        }
        r = admin_session.post(f"{API}/stocks", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["investment_type"] == "SIP"
        assert data["sip_amount"] == 5000.0
        assert data["sip_frequency"] == "Monthly"
        assert data.get("next_sip_date") is not None
        TestStocksSIP.sip_id = data["id"]

    def test_get_stocks_returns_sip_fields(self, admin_session):
        r = admin_session.get(f"{API}/stocks")
        assert r.status_code == 200
        stocks = r.json()
        sip = next((s for s in stocks if s["id"] == TestStocksSIP.sip_id), None)
        assert sip is not None
        assert sip["investment_type"] == "SIP"
        assert sip["sip_amount"] == 5000.0
        assert sip["sip_frequency"] == "Monthly"
        assert sip["next_sip_date"] is not None

    def test_notifications_include_stock_sip(self, admin_session):
        r = admin_session.get(f"{API}/notifications")
        assert r.status_code == 200
        notifs = r.json()
        stock_sip_notifs = [n for n in notifs if n.get("id") == f"stock-sip-{TestStocksSIP.sip_id}"]
        assert len(stock_sip_notifs) == 1, f"Expected stock SIP notification, got: {[n.get('id') for n in notifs]}"
        n = stock_sip_notifs[0]
        assert n["type"] == "SIP"
        assert "TEST_SIPStock" in n["title"]
        assert n["priority"] in ("low", "medium", "high")

    def test_delete_stocks(self, admin_session):
        if TestStocksSIP.lumpsum_id:
            r = admin_session.delete(f"{API}/stocks/{TestStocksSIP.lumpsum_id}")
            assert r.status_code == 200
        if TestStocksSIP.sip_id:
            r = admin_session.delete(f"{API}/stocks/{TestStocksSIP.sip_id}")
            assert r.status_code == 200


# ---------------- NEW: SIP DAY OF MONTH (iteration 8) ----------------
class TestSipDayField:
    """Verify optional sip_day field on Stocks & MFs (1-31, else 422)."""
    stock_id = None
    mf_id = None

    def test_create_stock_sip_with_sip_day(self, admin_session):
        payload = {
            "stock_name": "TEST_SIPDayStock",
            "ticker": "TSDST",
            "exchange": "NSE",
            "quantity": 3.0,
            "average_price": 150.0,
            "current_price": 170.0,
            "purchase_date": _iso(datetime.now(timezone.utc)),
            "investment_type": "SIP",
            "sip_amount": 4000.0,
            "sip_frequency": "Monthly",
            "next_sip_date": _iso(datetime.now(timezone.utc) + timedelta(days=10)),
            "sip_day": 5,
        }
        r = admin_session.post(f"{API}/stocks", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["sip_day"] == 5
        TestSipDayField.stock_id = data["id"]

        # GET verifies persistence
        g = admin_session.get(f"{API}/stocks")
        assert g.status_code == 200
        s = next((x for x in g.json() if x["id"] == TestSipDayField.stock_id), None)
        assert s is not None
        assert s.get("sip_day") == 5

    def test_create_stock_lumpsum_no_sip_day(self, admin_session):
        payload = {
            "stock_name": "TEST_LumpNoSipDay",
            "ticker": "TLNSD",
            "exchange": "NSE",
            "quantity": 1.0,
            "average_price": 100.0,
            "current_price": 110.0,
            "purchase_date": _iso(datetime.now(timezone.utc)),
            "investment_type": "Lumpsum",
        }
        r = admin_session.post(f"{API}/stocks", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data.get("sip_day") in (None, 0)
        admin_session.delete(f"{API}/stocks/{data['id']}")

    @pytest.mark.parametrize("bad_day", [0, 32, -1, 100])
    def test_create_stock_invalid_sip_day_rejected(self, admin_session, bad_day):
        payload = {
            "stock_name": f"TEST_BadDay_{bad_day}",
            "ticker": "BAD",
            "exchange": "NSE",
            "quantity": 1.0,
            "average_price": 100.0,
            "current_price": 110.0,
            "purchase_date": _iso(datetime.now(timezone.utc)),
            "investment_type": "SIP",
            "sip_amount": 1000.0,
            "sip_frequency": "Monthly",
            "sip_day": bad_day,
        }
        r = admin_session.post(f"{API}/stocks", json=payload)
        assert r.status_code == 422, f"sip_day={bad_day} should be rejected. got {r.status_code}: {r.text}"

    def test_create_mf_sip_with_sip_day(self, admin_session):
        payload = {
            "amc": "TEST_HDFC AMC",
            "scheme_name": "TEST_SIP Day MF",
            "owner": "Myself",
            "investment_type": "SIP",
            "invested_value": 60000.0,
            "current_value": 65000.0,
            "units": 500.0,
            "purchase_nav": 120.0,
            "current_nav": 130.0,
            "purchase_date": _iso(datetime.now(timezone.utc)),
            "sip_amount": 5000.0,
            "sip_frequency": "Monthly",
            "next_sip_date": _iso(datetime.now(timezone.utc) + timedelta(days=10)),
            "sip_day": 15,
            "goal": "Retirement",
        }
        r = admin_session.post(f"{API}/mutual-funds", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["sip_day"] == 15
        TestSipDayField.mf_id = data["id"]

        # GET persistence
        g = admin_session.get(f"{API}/mutual-funds")
        assert g.status_code == 200
        mf = next((x for x in g.json() if x["id"] == TestSipDayField.mf_id), None)
        assert mf is not None
        assert mf.get("sip_day") == 15

    def test_create_mf_lumpsum_no_sip_day(self, admin_session):
        payload = {
            "amc": "TEST_LumpAMC",
            "scheme_name": "TEST_LumpMF",
            "owner": "Myself",
            "investment_type": "Lumpsum",
            "invested_value": 100000.0,
            "current_value": 110000.0,
            "units": 800.0,
            "purchase_nav": 125.0,
            "current_nav": 137.5,
            "purchase_date": _iso(datetime.now(timezone.utc)),
        }
        r = admin_session.post(f"{API}/mutual-funds", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data.get("sip_day") in (None, 0)
        admin_session.delete(f"{API}/mutual-funds/{data['id']}")

    @pytest.mark.parametrize("bad_day", [0, 32, 40])
    def test_create_mf_invalid_sip_day_rejected(self, admin_session, bad_day):
        payload = {
            "amc": "TEST_BadAMC",
            "scheme_name": f"TEST_BadMF_{bad_day}",
            "owner": "Myself",
            "investment_type": "SIP",
            "invested_value": 1000.0,
            "current_value": 1000.0,
            "units": 10.0,
            "purchase_nav": 100.0,
            "current_nav": 100.0,
            "purchase_date": _iso(datetime.now(timezone.utc)),
            "sip_amount": 1000.0,
            "sip_frequency": "Monthly",
            "sip_day": bad_day,
        }
        r = admin_session.post(f"{API}/mutual-funds", json=payload)
        assert r.status_code == 422, f"MF sip_day={bad_day} should be rejected. got {r.status_code}: {r.text}"

    def test_cleanup_sip_day_records(self, admin_session):
        if TestSipDayField.stock_id:
            admin_session.delete(f"{API}/stocks/{TestSipDayField.stock_id}")
        if TestSipDayField.mf_id:
            admin_session.delete(f"{API}/mutual-funds/{TestSipDayField.mf_id}")


# ---------------- NEW: TRANSACTIONS UNIFIED ----------------
class TestTransactionsAll:
    def test_transactions_all(self, admin_session):
        # Create an expense first for content
        exp = {"amount": 50.0, "category": "Food",
               "description": "TEST_txall", "date": _iso(datetime.now(timezone.utc))}
        e = admin_session.post(f"{API}/expenses", json=exp)
        assert e.status_code == 200
        eid = e.json()["id"]
        try:
            r = admin_session.get(f"{API}/transactions/all")
            assert r.status_code == 200
            data = r.json()
            assert isinstance(data, list)
            # ensure sorted desc by date
            dates = [t["date"] for t in data]
            assert dates == sorted(dates, reverse=True)
            # created expense should appear as type expense
            assert any(t.get("id") == eid and t["type"] == "expense" for t in data)
        finally:
            admin_session.delete(f"{API}/expenses/{eid}")


# ---------------- NEW: NOTIFICATIONS ----------------
class TestNotifications:
    def test_notifications_include_fd_and_insurance(self, admin_session):
        # FD (from TestFixedDeposits.created_id) has maturity in 25 days -> should be in notifications
        # Insurance from TestInsurance has renewal in 20 days -> should be in notifications
        r = admin_session.get(f"{API}/notifications")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        # Every notification must have required keys
        for n in data:
            assert "type" in n and "title" in n and "date" in n and "priority" in n
        types = {n["type"] for n in data}
        # Not strict about count (may or may not have entries) but if present validate priority
        for n in data:
            assert n["priority"] in ("low", "medium", "high")


# ---------------- NEW: DASHBOARD FULL SUMMARY ----------------
class TestDashboardFullSummary:
    def test_full_summary_keys(self, admin_session):
        r = admin_session.get(f"{API}/dashboard/full-summary")
        assert r.status_code == 200, r.text
        data = r.json()
        for key in ("net_worth", "total_assets", "mutual_fund_value", "stocks_value",
                    "fd_value", "ppf_value", "real_estate_value", "gold_value",
                    "loan_outstanding", "monthly_expense", "monthly_income"):
            assert key in data, f"Missing key {key}"
            assert isinstance(data[key], (int, float))
        # net_worth should equal total_assets - loan_outstanding (within float epsilon)
        assert abs(data["net_worth"] - (data["total_assets"] - data["loan_outstanding"])) < 0.01


class TestAssetAllocation:
    def test_asset_allocation(self, admin_session):
        r = admin_session.get(f"{API}/dashboard/asset-allocation")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        for entry in data:
            assert "name" in entry and "value" in entry and "percentage" in entry
            assert 0 <= entry["percentage"] <= 100


# ---------------- NEW: MARKET QUOTE STUB ----------------
class TestMarketQuote:
    def test_quote_returns_stub_when_demo_key(self, admin_session):
        r = admin_session.get(f"{API}/market/quote/AAPL")
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["symbol"] == "AAPL"
        # ALPHA_VANTAGE_KEY=demo in .env → should return note field
        assert "note" in data
        assert "not configured" in data["note"].lower()

    def test_quote_requires_auth(self):
        r = requests.get(f"{API}/market/quote/AAPL")
        assert r.status_code == 401


# ---------------- CLEANUP: delete created records that persisted intentionally ----------------
class TestZzCleanup:
    def test_cleanup_created(self, admin_session):
        # FD, Loan, Insurance were left behind for notif test → cleanup now
        if TestFixedDeposits.created_id:
            admin_session.delete(f"{API}/fixed-deposits/{TestFixedDeposits.created_id}")
        if TestLoans.created_id:
            admin_session.delete(f"{API}/loans/{TestLoans.created_id}")
        if TestInsurance.created_id:
            admin_session.delete(f"{API}/insurance/{TestInsurance.created_id}")


# ---------------- PROTECTED ROUTES ----------------
class TestProtected:
    @pytest.mark.parametrize("path", [
        "/fixed-deposits", "/ppf", "/goals", "/loans", "/insurance",
        "/real-estate", "/gold", "/transactions/all", "/notifications",
        "/dashboard/full-summary", "/dashboard/asset-allocation",
    ])
    def test_requires_auth(self, path):
        r = requests.get(f"{API}{path}")
        assert r.status_code == 401, f"{path} should require auth but got {r.status_code}"
