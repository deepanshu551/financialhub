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
    FixedDepositCreate, PPFCreate, FamilyMember
)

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
