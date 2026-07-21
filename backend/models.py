from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List, Literal
from datetime import datetime

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    role: str = "user"
    created_at: datetime

class FamilyMember(BaseModel):
    name: str
    relation: Literal["Myself", "Mother", "Father", "Wife", "Husband", "Child", "Other"]
    email: Optional[str] = None
    phone: Optional[str] = None

class ExpenseCreate(BaseModel):
    amount: float
    category: Literal["Food", "Travel", "Shopping", "Bills", "Fuel", "Insurance", "Medical", "Entertainment", "Household", "Education", "Miscellaneous"]
    description: Optional[str] = None
    date: datetime
    family_member_id: Optional[str] = None
    is_recurring: bool = False

class IncomeCreate(BaseModel):
    amount: float
    source: Literal["Salary", "Rent", "Interest", "Dividend", "Freelance", "Business", "Other"]
    description: Optional[str] = None
    date: datetime
    family_member_id: Optional[str] = None
    is_taxable: bool = True

class MutualFundCreate(BaseModel):
    amc: str
    scheme_name: str
    folio_number: Optional[str] = None
    owner: str
    investment_type: Literal["SIP", "Lumpsum"]
    invested_value: float
    current_value: float
    units: float
    purchase_nav: float
    current_nav: float
    purchase_date: datetime
    sip_amount: Optional[float] = None
    sip_frequency: Optional[Literal["Monthly", "Quarterly", "Yearly"]] = None
    next_sip_date: Optional[datetime] = None
    sip_day: Optional[int] = Field(default=None, ge=1, le=31)
    goal: Optional[Literal["Retirement", "House", "Child", "Emergency", "Vacation", "Education"]] = None

class StockCreate(BaseModel):
    stock_name: str
    ticker: str
    exchange: Literal["NSE", "BSE"]
    quantity: float
    average_price: float
    current_price: float
    sector: Optional[str] = None
    industry: Optional[str] = None
    broker: Optional[str] = None
    purchase_date: datetime
    investment_type: Literal["SIP", "Lumpsum"] = "Lumpsum"
    sip_amount: Optional[float] = None
    sip_frequency: Optional[Literal["Monthly", "Quarterly", "Yearly"]] = None
    next_sip_date: Optional[datetime] = None
    sip_day: Optional[int] = Field(default=None, ge=1, le=31)

class FixedDepositCreate(BaseModel):
    bank: str
    fd_number: Optional[str] = None
    owner: str
    principal: float
    interest_rate: float
    compounding: Literal["Monthly", "Quarterly", "Half Yearly", "Yearly"]
    start_date: datetime
    maturity_date: datetime
    maturity_amount: float
    nominee: Optional[str] = None

class PPFCreate(BaseModel):
    account_number: str
    owner: str
    opening_date: datetime
    yearly_deposit: float
    current_balance: float
    interest_rate: float = 7.1
    nominee: Optional[str] = None

class GoalCreate(BaseModel):
    name: str
    goal_type: Literal["Retirement", "House", "Car", "Emergency Fund", "Vacation", "Education", "Marriage", "Other"]
    target_amount: float
    current_amount: float = 0
    target_date: datetime
    monthly_sip: Optional[float] = None
    priority: Literal["High", "Medium", "Low"] = "Medium"

class LoanCreate(BaseModel):
    loan_type: Literal["Home Loan", "Car Loan", "Personal Loan", "Education Loan", "Other"]
    lender: str
    owner: str
    principal: float
    outstanding: float
    interest_rate: float
    emi: float
    tenure_months: int
    start_date: datetime
    end_date: datetime

class InsuranceCreate(BaseModel):
    policy_name: str
    insurance_type: Literal["Life", "Health", "Vehicle", "Property", "Travel"]
    provider: str
    owner: str
    policy_number: str
    premium: float
    frequency: Literal["Monthly", "Quarterly", "Half Yearly", "Yearly"] = "Yearly"
    coverage: float
    start_date: datetime
    renewal_date: datetime
    nominee: Optional[str] = None

class RealEstateCreate(BaseModel):
    property_name: str
    property_type: Literal["Apartment", "House", "Land", "Commercial", "Other"]
    owner: str
    purchase_date: datetime
    purchase_cost: float
    current_market_value: float
    rental_income: Optional[float] = 0
    address: Optional[str] = None

class GoldCreate(BaseModel):
    gold_type: Literal["Physical", "Gold ETF", "SGB", "Jewellery", "Digital Gold"]
    owner: str
    weight_grams: Optional[float] = None
    purchase_price: float
    current_price: float
    purchase_date: datetime
    description: Optional[str] = None
