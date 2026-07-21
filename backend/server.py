from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from datetime import datetime, timezone, timedelta
from bson import ObjectId
from typing import List, Optional
import secrets

from auth import hash_password, verify_password, create_access_token, create_refresh_token, get_current_user
from models import (
    UserRegister, UserLogin, UserResponse, 
    ExpenseCreate, IncomeCreate, MutualFundCreate, StockCreate,
    FixedDepositCreate, PPFCreate, FamilyMember,
    GoalCreate, LoanCreate, InsuranceCreate, RealEstateCreate, GoldCreate
)
import httpx

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Dependency to get current user
async def current_user(request: Request):
    user = await get_current_user(request, db)
    # Normalize: ensure user dict has 'id' field (auth returns '_id' as string)
    user["id"] = user.get("_id")
    return user

# Seed admin user
async def seed_admin():
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@wealthdashboard.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        hashed = hash_password(admin_password)
        await db.users.insert_one({
            "email": admin_email,
            "password_hash": hashed,
            "name": "Admin",
            "role": "admin",
            "created_at": datetime.now(timezone.utc)
        })
        logging.info(f"Admin user created: {admin_email}")
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one(
            {"email": admin_email},
            {"$set": {"password_hash": hash_password(admin_password)}}
        )
        logging.info(f"Admin password updated")
    
    # Create test user
    test_email = "user@test.com"
    test_password = "user123"
    test_user = await db.users.find_one({"email": test_email})
    if test_user is None:
        hashed = hash_password(test_password)
        await db.users.insert_one({
            "email": test_email,
            "password_hash": hashed,
            "name": "Test User",
            "role": "user",
            "created_at": datetime.now(timezone.utc)
        })
        logging.info(f"Test user created: {test_email}")

@app.on_event("startup")
async def startup_event():
    await seed_admin()
    await db.users.create_index("email", unique=True)
    await db.password_reset_tokens.create_index("expires_at", expireAfterSeconds=0)
    await db.login_attempts.create_index("identifier")
    logging.info("Database indexes created")

# ============ AUTH ROUTES ============

@api_router.post("/auth/register")
async def register(user_data: UserRegister, response: Response):
    email = user_data.email.lower()
    
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    password_hash = hash_password(user_data.password)
    
    user_doc = {
        "email": email,
        "password_hash": password_hash,
        "name": user_data.name,
        "role": "user",
        "created_at": datetime.now(timezone.utc)
    }
    
    result = await db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)
    
    access_token = create_access_token(user_id, email)
    refresh_token = create_refresh_token(user_id)
    
    response.set_cookie(
        key="access_token", value=access_token, httponly=True,
        secure=False, samesite="lax", max_age=900, path="/"
    )
    response.set_cookie(
        key="refresh_token", value=refresh_token, httponly=True,
        secure=False, samesite="lax", max_age=604800, path="/"
    )
    
    return {
        "id": user_id,
        "email": email,
        "name": user_data.name,
        "role": "user",
        "created_at": user_doc["created_at"]
    }

@api_router.post("/auth/login")
async def login(credentials: UserLogin, response: Response, request: Request):
    email = credentials.email.lower()
    
    # Check brute force
    client_ip = request.client.host if request.client else "unknown"
    identifier = f"{client_ip}:{email}"
    
    attempts_doc = await db.login_attempts.find_one({"identifier": identifier})
    if attempts_doc and attempts_doc.get("locked_until"):
        if attempts_doc["locked_until"] > datetime.now(timezone.utc):
            raise HTTPException(status_code=429, detail="Too many failed attempts. Try again later.")
    
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(credentials.password, user["password_hash"]):
        # Increment failed attempts
        if attempts_doc:
            failed_count = attempts_doc.get("failed_count", 0) + 1
            update_data = {"failed_count": failed_count}
            if failed_count >= 5:
                update_data["locked_until"] = datetime.now(timezone.utc) + timedelta(minutes=15)
            await db.login_attempts.update_one(
                {"identifier": identifier},
                {"$set": update_data}
            )
        else:
            await db.login_attempts.insert_one({
                "identifier": identifier,
                "failed_count": 1,
                "created_at": datetime.now(timezone.utc)
            })
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Clear failed attempts
    await db.login_attempts.delete_one({"identifier": identifier})
    
    user_id = str(user["_id"])
    access_token = create_access_token(user_id, email)
    refresh_token = create_refresh_token(user_id)
    
    response.set_cookie(
        key="access_token", value=access_token, httponly=True,
        secure=False, samesite="lax", max_age=900, path="/"
    )
    response.set_cookie(
        key="refresh_token", value=refresh_token, httponly=True,
        secure=False, samesite="lax", max_age=604800, path="/"
    )
    
    return {
        "id": user_id,
        "email": user["email"],
        "name": user["name"],
        "role": user.get("role", "user"),
        "created_at": user["created_at"]
    }

@api_router.get("/auth/me")
async def get_me(user: dict = Depends(current_user)):
    # Return with 'id' field for frontend compatibility
    return {
        "id": user["_id"],
        "email": user["email"],
        "name": user["name"],
        "role": user.get("role", "user"),
        "created_at": user.get("created_at"),
    }

@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie(key="access_token", path="/")
    response.delete_cookie(key="refresh_token", path="/")
    return {"message": "Logged out successfully"}

# ============ FAMILY MEMBER ROUTES ============

@api_router.get("/family-members")
async def get_family_members(user: dict = Depends(current_user)):
    members = await db.family_members.find(
        {"user_id": user["id"]},
        {"_id": 0}
    ).to_list(100)
    return members

@api_router.post("/family-members")
async def create_family_member(member: FamilyMember, user: dict = Depends(current_user)):
    member_doc = member.model_dump()
    member_doc["user_id"] = user["id"]
    member_doc["created_at"] = datetime.now(timezone.utc)
    
    result = await db.family_members.insert_one(member_doc)
    member_doc["id"] = str(result.inserted_id)
    member_doc.pop("_id", None)
    return member_doc

# ============ EXPENSE ROUTES ============

@api_router.get("/expenses")
async def get_expenses(
    user: dict = Depends(current_user),
    family_member_id: Optional[str] = None,
    category: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
):
    query = {"user_id": user["id"]}
    if family_member_id:
        query["family_member_id"] = family_member_id
    if category:
        query["category"] = category
    if start_date:
        query["date"] = {"$gte": datetime.fromisoformat(start_date.replace('Z', '+00:00'))}
    if end_date:
        if "date" not in query:
            query["date"] = {}
        query["date"]["$lte"] = datetime.fromisoformat(end_date.replace('Z', '+00:00'))
    
    expenses = await db.expenses.find(query, {"_id": 0}).sort("date", -1).to_list(1000)
    return expenses

@api_router.post("/expenses")
async def create_expense(expense: ExpenseCreate, user: dict = Depends(current_user)):
    expense_doc = expense.model_dump()
    expense_doc["user_id"] = user["id"]
    expense_doc["id"] = str(ObjectId())
    expense_doc["created_at"] = datetime.now(timezone.utc)
    
    await db.expenses.insert_one(expense_doc)
    expense_doc.pop("_id", None)
    return expense_doc

@api_router.delete("/expenses/{expense_id}")
async def delete_expense(expense_id: str, user: dict = Depends(current_user)):
    result = await db.expenses.delete_one({"id": expense_id, "user_id": user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Expense not found")
    return {"message": "Expense deleted"}

# ============ INCOME ROUTES ============

@api_router.get("/income")
async def get_income(
    user: dict = Depends(current_user),
    family_member_id: Optional[str] = None,
    source: Optional[str] = None
):
    query = {"user_id": user["id"]}
    if family_member_id:
        query["family_member_id"] = family_member_id
    if source:
        query["source"] = source
    
    income_list = await db.income.find(query, {"_id": 0}).sort("date", -1).to_list(1000)
    return income_list

@api_router.post("/income")
async def create_income(income: IncomeCreate, user: dict = Depends(current_user)):
    income_doc = income.model_dump()
    income_doc["user_id"] = user["id"]
    income_doc["id"] = str(ObjectId())
    income_doc["created_at"] = datetime.now(timezone.utc)
    
    await db.income.insert_one(income_doc)
    income_doc.pop("_id", None)
    return income_doc

@api_router.delete("/income/{income_id}")
async def delete_income(income_id: str, user: dict = Depends(current_user)):
    result = await db.income.delete_one({"id": income_id, "user_id": user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Income not found")
    return {"message": "Income deleted"}

# ============ MUTUAL FUND ROUTES ============

@api_router.get("/mutual-funds")
async def get_mutual_funds(user: dict = Depends(current_user)):
    funds = await db.mutual_funds.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    return funds

@api_router.post("/mutual-funds")
async def create_mutual_fund(fund: MutualFundCreate, user: dict = Depends(current_user)):
    fund_doc = fund.model_dump()
    fund_doc["user_id"] = user["id"]
    fund_doc["id"] = str(ObjectId())
    fund_doc["created_at"] = datetime.now(timezone.utc)
    
    await db.mutual_funds.insert_one(fund_doc)
    fund_doc.pop("_id", None)
    return fund_doc

@api_router.delete("/mutual-funds/{fund_id}")
async def delete_mutual_fund(fund_id: str, user: dict = Depends(current_user)):
    result = await db.mutual_funds.delete_one({"id": fund_id, "user_id": user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Mutual fund not found")
    return {"message": "Mutual fund deleted"}

# ============ STOCK ROUTES ============

@api_router.get("/stocks")
async def get_stocks(user: dict = Depends(current_user)):
    stocks = await db.stocks.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    return stocks

@api_router.post("/stocks")
async def create_stock(stock: StockCreate, user: dict = Depends(current_user)):
    stock_doc = stock.model_dump()
    stock_doc["user_id"] = user["id"]
    stock_doc["id"] = str(ObjectId())
    stock_doc["created_at"] = datetime.now(timezone.utc)
    
    await db.stocks.insert_one(stock_doc)
    stock_doc.pop("_id", None)
    return stock_doc

@api_router.delete("/stocks/{stock_id}")
async def delete_stock(stock_id: str, user: dict = Depends(current_user)):
    result = await db.stocks.delete_one({"id": stock_id, "user_id": user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Stock not found")
    return {"message": "Stock deleted"}

# ============ DASHBOARD ROUTES ============

@api_router.get("/dashboard/summary")
async def get_dashboard_summary(user: dict = Depends(current_user)):
    # Get current month start
    now = datetime.now(timezone.utc)
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    
    # Total expenses this month
    expenses = await db.expenses.find({
        "user_id": user["id"],
        "date": {"$gte": month_start}
    }, {"_id": 0}).to_list(1000)
    total_expense = sum(e["amount"] for e in expenses)
    
    # Total income this month
    income_list = await db.income.find({
        "user_id": user["id"],
        "date": {"$gte": month_start}
    }, {"_id": 0}).to_list(1000)
    total_income = sum(i["amount"] for i in income_list)
    
    # Mutual funds value
    mf_list = await db.mutual_funds.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    mf_current_value = sum(f["current_value"] for f in mf_list)
    mf_invested_value = sum(f["invested_value"] for f in mf_list)
    
    # Stocks value
    stocks_list = await db.stocks.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    stocks_current_value = sum(s["quantity"] * s["current_price"] for s in stocks_list)
    stocks_invested_value = sum(s["quantity"] * s["average_price"] for s in stocks_list)
    
    # Calculate net worth
    net_worth = mf_current_value + stocks_current_value
    
    # Today's gain/loss (simplified - comparing with yesterday's values)
    todays_gain = (mf_current_value - mf_invested_value) + (stocks_current_value - stocks_invested_value)
    
    return {
        "net_worth": net_worth,
        "todays_gain": todays_gain,
        "monthly_expense": total_expense,
        "monthly_income": total_income,
        "mutual_fund_value": mf_current_value,
        "stocks_value": stocks_current_value,
        "cash": 0,  # To be implemented
        "bank_balance": 0,  # To be implemented
    }

@api_router.get("/dashboard/expense-by-category")
async def get_expense_by_category(user: dict = Depends(current_user)):
    now = datetime.now(timezone.utc)
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    
    expenses = await db.expenses.find({
        "user_id": user["id"],
        "date": {"$gte": month_start}
    }, {"_id": 0}).to_list(1000)
    
    category_totals = {}
    for expense in expenses:
        category = expense["category"]
        category_totals[category] = category_totals.get(category, 0) + expense["amount"]
    
    return [{"category": k, "amount": v} for k, v in category_totals.items()]

# ============ GENERIC CRUD HELPER ============

def build_crud_routes(prefix: str, collection_name: str, model_class, entity_name: str):
    """Create standard CRUD routes for a collection."""
    
    @api_router.get(f"/{prefix}")
    async def get_items(user: dict = Depends(current_user)):
        items = await db[collection_name].find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
        return items
    get_items.__name__ = f"get_{collection_name}"
    
    @api_router.post(f"/{prefix}")
    async def create_item(item: model_class, user: dict = Depends(current_user)):
        item_doc = item.model_dump()
        item_doc["user_id"] = user["id"]
        item_doc["id"] = str(ObjectId())
        item_doc["created_at"] = datetime.now(timezone.utc)
        await db[collection_name].insert_one(item_doc)
        item_doc.pop("_id", None)
        return item_doc
    create_item.__name__ = f"create_{collection_name}"
    
    @api_router.delete(f"/{prefix}/{{item_id}}")
    async def delete_item(item_id: str, user: dict = Depends(current_user)):
        result = await db[collection_name].delete_one({"id": item_id, "user_id": user["id"]})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail=f"{entity_name} not found")
        return {"message": f"{entity_name} deleted"}
    delete_item.__name__ = f"delete_{collection_name}"

# ============ FIXED DEPOSIT ROUTES ============
build_crud_routes("fixed-deposits", "fixed_deposits", FixedDepositCreate, "Fixed Deposit")

# ============ PPF ROUTES ============
build_crud_routes("ppf", "ppf_accounts", PPFCreate, "PPF Account")

# ============ GOALS ROUTES ============
build_crud_routes("goals", "goals", GoalCreate, "Goal")

# ============ LOAN ROUTES ============
build_crud_routes("loans", "loans", LoanCreate, "Loan")

# ============ INSURANCE ROUTES ============
build_crud_routes("insurance", "insurance", InsuranceCreate, "Insurance Policy")

# ============ REAL ESTATE ROUTES ============
build_crud_routes("real-estate", "real_estate", RealEstateCreate, "Real Estate")

# ============ GOLD ROUTES ============
build_crud_routes("gold", "gold", GoldCreate, "Gold")

# ============ UNIFIED TRANSACTIONS ROUTE ============

@api_router.get("/transactions/all")
async def get_all_transactions(user: dict = Depends(current_user)):
    """Unified transaction history across expenses, income, mutual funds, stocks."""
    transactions = []
    
    # Expenses
    expenses = await db.expenses.find({"user_id": user["id"]}, {"_id": 0}).to_list(500)
    for e in expenses:
        transactions.append({
            "id": e["id"],
            "type": "expense",
            "amount": e["amount"],
            "description": e.get("description") or e["category"],
            "category": e["category"],
            "date": e["date"],
        })
    
    # Income
    income = await db.income.find({"user_id": user["id"]}, {"_id": 0}).to_list(500)
    for i in income:
        transactions.append({
            "id": i["id"],
            "type": "income",
            "amount": i["amount"],
            "description": i.get("description") or i["source"],
            "category": i["source"],
            "date": i["date"],
        })
    
    # Mutual Fund Investments
    funds = await db.mutual_funds.find({"user_id": user["id"]}, {"_id": 0}).to_list(500)
    for f in funds:
        transactions.append({
            "id": f["id"],
            "type": "investment",
            "amount": f["invested_value"],
            "description": f["scheme_name"],
            "category": f"{f['amc']} - {f['investment_type']}",
            "date": f["purchase_date"],
        })
    
    # Stock Investments
    stocks = await db.stocks.find({"user_id": user["id"]}, {"_id": 0}).to_list(500)
    for s in stocks:
        transactions.append({
            "id": s["id"],
            "type": "investment",
            "amount": s["quantity"] * s["average_price"],
            "description": s["stock_name"],
            "category": f"{s['ticker']} ({s['exchange']})",
            "date": s["purchase_date"],
        })
    
    # Sort by date descending
    transactions.sort(key=lambda x: x["date"], reverse=True)
    return transactions

# ============ NOTIFICATIONS ROUTE ============

@api_router.get("/notifications")
async def get_notifications(user: dict = Depends(current_user)):
    """Generate notifications from upcoming SIPs, EMIs, FD maturity, Insurance renewal."""
    now = datetime.now(timezone.utc)
    upcoming_days = 30
    notifications = []
    
    # Upcoming SIPs (Mutual Funds)
    funds = await db.mutual_funds.find({
        "user_id": user["id"],
        "next_sip_date": {"$exists": True, "$ne": None}
    }, {"_id": 0}).to_list(500)
    for f in funds:
        if f.get("next_sip_date"):
            try:
                sip_date = f["next_sip_date"] if isinstance(f["next_sip_date"], datetime) else datetime.fromisoformat(str(f["next_sip_date"]).replace("Z", "+00:00"))
                if sip_date.tzinfo is None:
                    sip_date = sip_date.replace(tzinfo=timezone.utc)
                days_until = (sip_date - now).days
                if 0 <= days_until <= upcoming_days:
                    notifications.append({
                        "id": f"sip-{f['id']}",
                        "type": "SIP",
                        "title": f"Upcoming SIP: {f['scheme_name']}",
                        "description": f"\u20b9{f.get('sip_amount', 0):,.0f} on {sip_date.strftime('%d %b %Y')}",
                        "date": sip_date.isoformat(),
                        "priority": "medium",
                    })
            except Exception:
                pass
    
    # Upcoming SIPs (Stocks)
    stock_sips = await db.stocks.find({
        "user_id": user["id"],
        "investment_type": "SIP",
        "next_sip_date": {"$exists": True, "$ne": None}
    }, {"_id": 0}).to_list(500)
    for s in stock_sips:
        if s.get("next_sip_date"):
            try:
                sip_date = s["next_sip_date"] if isinstance(s["next_sip_date"], datetime) else datetime.fromisoformat(str(s["next_sip_date"]).replace("Z", "+00:00"))
                if sip_date.tzinfo is None:
                    sip_date = sip_date.replace(tzinfo=timezone.utc)
                days_until = (sip_date - now).days
                if 0 <= days_until <= upcoming_days:
                    notifications.append({
                        "id": f"stock-sip-{s['id']}",
                        "type": "SIP",
                        "title": f"Upcoming Stock SIP: {s['stock_name']}",
                        "description": f"\u20b9{s.get('sip_amount', 0):,.0f} on {sip_date.strftime('%d %b %Y')}",
                        "date": sip_date.isoformat(),
                        "priority": "medium",
                    })
            except Exception:
                pass
    
    # FD Maturity
    fds = await db.fixed_deposits.find({"user_id": user["id"]}, {"_id": 0}).to_list(500)
    for fd in fds:
        try:
            maturity_date = fd["maturity_date"] if isinstance(fd["maturity_date"], datetime) else datetime.fromisoformat(str(fd["maturity_date"]).replace("Z", "+00:00"))
            if maturity_date.tzinfo is None:
                maturity_date = maturity_date.replace(tzinfo=timezone.utc)
            days_until = (maturity_date - now).days
            if 0 <= days_until <= upcoming_days:
                notifications.append({
                    "id": f"fd-{fd['id']}",
                    "type": "FD Maturity",
                    "title": f"FD Maturity: {fd['bank']}",
                    "description": f"\u20b9{fd['maturity_amount']:,.0f} on {maturity_date.strftime('%d %b %Y')}",
                    "date": maturity_date.isoformat(),
                    "priority": "high",
                })
        except Exception:
            pass
    
    # Insurance Renewal
    policies = await db.insurance.find({"user_id": user["id"]}, {"_id": 0}).to_list(500)
    for p in policies:
        try:
            renewal_date = p["renewal_date"] if isinstance(p["renewal_date"], datetime) else datetime.fromisoformat(str(p["renewal_date"]).replace("Z", "+00:00"))
            if renewal_date.tzinfo is None:
                renewal_date = renewal_date.replace(tzinfo=timezone.utc)
            days_until = (renewal_date - now).days
            if 0 <= days_until <= upcoming_days:
                notifications.append({
                    "id": f"ins-{p['id']}",
                    "type": "Insurance Renewal",
                    "title": f"Renewal: {p['policy_name']}",
                    "description": f"Premium \u20b9{p['premium']:,.0f} due on {renewal_date.strftime('%d %b %Y')}",
                    "date": renewal_date.isoformat(),
                    "priority": "high",
                })
        except Exception:
            pass
    
    # Sort by date ascending
    notifications.sort(key=lambda x: x["date"])
    return notifications

# ============ ENHANCED DASHBOARD SUMMARY ============

@api_router.get("/dashboard/full-summary")
async def get_full_dashboard_summary(user: dict = Depends(current_user)):
    """Complete dashboard with all asset classes."""
    now = datetime.now(timezone.utc)
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    # Previous month range
    prev_month_end = month_start - timedelta(seconds=1)
    prev_month_start = prev_month_end.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    
    # Fetch all data in parallel
    expenses = await db.expenses.find({"user_id": user["id"], "date": {"$gte": month_start}}, {"_id": 0}).to_list(1000)
    income_list = await db.income.find({"user_id": user["id"], "date": {"$gte": month_start}}, {"_id": 0}).to_list(1000)
    prev_expenses = await db.expenses.find({"user_id": user["id"], "date": {"$gte": prev_month_start, "$lt": month_start}}, {"_id": 0}).to_list(1000)
    prev_income = await db.income.find({"user_id": user["id"], "date": {"$gte": prev_month_start, "$lt": month_start}}, {"_id": 0}).to_list(1000)
    mf_list = await db.mutual_funds.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    stocks_list = await db.stocks.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    fds = await db.fixed_deposits.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    ppfs = await db.ppf_accounts.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    loans = await db.loans.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    real_estate = await db.real_estate.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    gold = await db.gold.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    
    mf_current = sum(f["current_value"] for f in mf_list)
    mf_invested = sum(f["invested_value"] for f in mf_list)
    stocks_current = sum(s["quantity"] * s["current_price"] for s in stocks_list)
    stocks_invested = sum(s["quantity"] * s["average_price"] for s in stocks_list)
    fd_total = sum(fd["principal"] for fd in fds)
    ppf_total = sum(p["current_balance"] for p in ppfs)
    loan_outstanding = sum(l["outstanding"] for l in loans)
    real_estate_value = sum(r["current_market_value"] for r in real_estate)
    gold_value = sum(g["current_price"] for g in gold)
    
    total_assets = mf_current + stocks_current + fd_total + ppf_total + real_estate_value + gold_value
    net_worth = total_assets - loan_outstanding
    todays_gain = (mf_current - mf_invested) + (stocks_current - stocks_invested)
    
    # Month-over-month change %
    monthly_income_val = sum(i["amount"] for i in income_list)
    monthly_expense_val = sum(e["amount"] for e in expenses)
    prev_income_val = sum(i["amount"] for i in prev_income)
    prev_expense_val = sum(e["amount"] for e in prev_expenses)
    
    def _pct_change(curr: float, prev: float) -> Optional[float]:
        if prev == 0:
            return None
        return round(((curr - prev) / prev) * 100, 1)
    
    def _gain_pct(current: float, invested: float) -> Optional[float]:
        if invested == 0:
            return None
        return round(((current - invested) / invested) * 100, 1)
    
    return {
        "net_worth": net_worth,
        "total_assets": total_assets,
        "todays_gain": todays_gain,
        "monthly_expense": monthly_expense_val,
        "monthly_income": monthly_income_val,
        "monthly_income_change_pct": _pct_change(monthly_income_val, prev_income_val),
        "monthly_expense_change_pct": _pct_change(monthly_expense_val, prev_expense_val),
        "mutual_fund_value": mf_current,
        "mutual_fund_gain_pct": _gain_pct(mf_current, mf_invested),
        "stocks_value": stocks_current,
        "stocks_gain_pct": _gain_pct(stocks_current, stocks_invested),
        "fd_value": fd_total,
        "ppf_value": ppf_total,
        "real_estate_value": real_estate_value,
        "gold_value": gold_value,
        "loan_outstanding": loan_outstanding,
        "cash": 0,
        "bank_balance": 0,
    }

@api_router.get("/dashboard/asset-allocation")
async def get_asset_allocation(user: dict = Depends(current_user)):
    """Asset allocation across all asset classes."""
    mf_list = await db.mutual_funds.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    stocks_list = await db.stocks.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    fds = await db.fixed_deposits.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    ppfs = await db.ppf_accounts.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    real_estate = await db.real_estate.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    gold = await db.gold.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    
    allocation = [
        {"name": "Mutual Funds", "value": sum(f["current_value"] for f in mf_list)},
        {"name": "Stocks", "value": sum(s["quantity"] * s["current_price"] for s in stocks_list)},
        {"name": "Fixed Deposits", "value": sum(fd["principal"] for fd in fds)},
        {"name": "PPF", "value": sum(p["current_balance"] for p in ppfs)},
        {"name": "Real Estate", "value": sum(r["current_market_value"] for r in real_estate)},
        {"name": "Gold", "value": sum(g["current_price"] for g in gold)},
    ]
    
    total = sum(a["value"] for a in allocation) or 1
    return [{**a, "percentage": round((a["value"] / total) * 100, 1)} for a in allocation if a["value"] > 0]

@api_router.get("/dashboard/net-worth-history")
async def get_net_worth_history(user: dict = Depends(current_user)):
    """Compute month-end net worth for the last 6 months from stored assets & liabilities.
    
    Approximation: For each month-end M we include only assets whose recorded start/purchase
    date is on or before M. FD principal, MF/Stock invested_value, Real Estate purchase_cost,
    Gold purchase_price, and PPF current_balance are treated as the recorded value at that
    point in time; loans are subtracted at their current outstanding when they existed.
    Cumulative income − expense flows through the months on top of this.
    """
    now = datetime.now(timezone.utc)
    # Build list of 6 month-end datetimes (oldest first)
    months = []
    year = now.year
    month = now.month
    for _ in range(6):
        # last microsecond of the month
        if month == 12:
            next_month_start = datetime(year + 1, 1, 1, tzinfo=timezone.utc)
        else:
            next_month_start = datetime(year, month + 1, 1, tzinfo=timezone.utc)
        month_end = next_month_start - timedelta(microseconds=1)
        months.append(month_end)
        # step back one month
        month -= 1
        if month == 0:
            month = 12
            year -= 1
    months.reverse()
    
    # Fetch all relevant docs once
    mf_list = await db.mutual_funds.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    stocks_list = await db.stocks.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    fds = await db.fixed_deposits.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    ppfs = await db.ppf_accounts.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    real_estate = await db.real_estate.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    gold = await db.gold.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    loans = await db.loans.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    expenses = await db.expenses.find({"user_id": user["id"]}, {"_id": 0}).to_list(5000)
    income_list = await db.income.find({"user_id": user["id"]}, {"_id": 0}).to_list(5000)
    
    def _to_dt(v):
        if isinstance(v, datetime):
            return v if v.tzinfo else v.replace(tzinfo=timezone.utc)
        return datetime.fromisoformat(str(v).replace("Z", "+00:00"))
    
    series = []
    for m_end in months:
        mf_val = sum(f["current_value"] for f in mf_list if _to_dt(f["purchase_date"]) <= m_end)
        stk_val = sum(s["quantity"] * s["current_price"] for s in stocks_list if _to_dt(s["purchase_date"]) <= m_end)
        fd_val = sum(fd["principal"] for fd in fds if _to_dt(fd["start_date"]) <= m_end)
        ppf_val = sum(p["current_balance"] for p in ppfs if _to_dt(p["opening_date"]) <= m_end)
        re_val = sum(r["current_market_value"] for r in real_estate if _to_dt(r["purchase_date"]) <= m_end)
        gold_val = sum(g["current_price"] for g in gold if _to_dt(g["purchase_date"]) <= m_end)
        loan_val = sum(l["outstanding"] for l in loans if _to_dt(l["start_date"]) <= m_end)
        # Cumulative cash surplus up to m_end
        inc_val = sum(i["amount"] for i in income_list if _to_dt(i["date"]) <= m_end)
        exp_val = sum(e["amount"] for e in expenses if _to_dt(e["date"]) <= m_end)
        net = mf_val + stk_val + fd_val + ppf_val + re_val + gold_val + (inc_val - exp_val) - loan_val
        series.append({
            "month": m_end.strftime("%b"),
            "year": m_end.year,
            "value": round(net, 2),
        })
    return series

# ============ ALPHA VANTAGE ROUTES ============

@api_router.get("/market/quote/{symbol}")
async def get_stock_quote(symbol: str, user: dict = Depends(current_user)):
    """Fetch real-time stock quote from Alpha Vantage."""
    api_key = os.environ.get("ALPHA_VANTAGE_KEY", "demo")
    if not api_key or api_key == "demo":
        # Return mock data if key not configured
        return {
            "symbol": symbol,
            "price": 0,
            "change": 0,
            "change_percent": "0%",
            "note": "Alpha Vantage API key not configured. Set ALPHA_VANTAGE_KEY in backend/.env"
        }
    
    url = f"https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol={symbol}&apikey={api_key}"
    try:
        async with httpx.AsyncClient(timeout=10.0) as http_client:
            response = await http_client.get(url)
            data = response.json()
            quote = data.get("Global Quote", {})
            if not quote:
                return {"symbol": symbol, "price": 0, "change": 0, "change_percent": "0%", "error": "No data"}
            return {
                "symbol": quote.get("01. symbol", symbol),
                "price": float(quote.get("05. price", 0)),
                "change": float(quote.get("09. change", 0)),
                "change_percent": quote.get("10. change percent", "0%"),
                "volume": int(quote.get("06. volume", 0)),
                "last_updated": quote.get("07. latest trading day", ""),
            }
    except Exception as e:
        logging.error(f"Alpha Vantage error for {symbol}: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch quote: {str(e)}")

@api_router.get("/market/search")
async def search_symbol(keywords: str, user: dict = Depends(current_user)):
    """Search stocks by keyword using Alpha Vantage."""
    api_key = os.environ.get("ALPHA_VANTAGE_KEY", "demo")
    if not api_key or api_key == "demo":
        return {"results": [], "note": "Alpha Vantage API key not configured"}
    
    url = f"https://www.alphavantage.co/query?function=SYMBOL_SEARCH&keywords={keywords}&apikey={api_key}"
    try:
        async with httpx.AsyncClient(timeout=10.0) as http_client:
            response = await http_client.get(url)
            data = response.json()
            matches = data.get("bestMatches", [])
            return {
                "results": [
                    {
                        "symbol": m.get("1. symbol"),
                        "name": m.get("2. name"),
                        "type": m.get("3. type"),
                        "region": m.get("4. region"),
                        "currency": m.get("8. currency"),
                    }
                    for m in matches[:10]
                ]
            }
    except Exception as e:
        logging.error(f"Alpha Vantage search error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to search: {str(e)}")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.environ.get("FRONTEND_URL", "http://localhost:3000")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
