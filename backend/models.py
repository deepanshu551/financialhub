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
    nominee: Optional[str] = None
