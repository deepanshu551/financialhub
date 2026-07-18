# Wealth Dashboard - Personal Finance Management Application

## Original Problem Statement
Build a production-ready Personal Finance Management Web Application - a complete Wealth Dashboard for Indian families. Not just an expense tracker but a comprehensive financial hub covering all wealth aspects (Dashboard, Expenses, Income, Mutual Funds, Stocks, FDs, PPF, Gold, Real Estate, Loans, Insurance, Goals, Reports, Analytics, Family Members).

## Architecture
- **Frontend**: React 19, TailwindCSS, Shadcn UI, React Router, TanStack Query, Framer Motion, Recharts, @phosphor-icons/react
- **Backend**: FastAPI, MongoDB (motor), JWT Authentication with httpOnly cookies
- **Design**: Dark theme with emerald-tinted black (#060908), Amber accent (#FBBF24), Outfit font for headings, Inter for body, glassmorphism effects

## User Personas
- **Primary User**: Indian family head managing wealth for entire family (self, spouse, parents, children)
- **Secondary User**: Individual investor tracking personal finances

## Core Requirements (Static)
- Multi-module financial tracking (expenses, income, investments, loans, insurance)
- Family member portfolio management
- JWT-based secure authentication
- Real-time portfolio calculations (gain/loss, XIRR)
- Dashboard with net worth aggregation and asset allocation
- Beautiful, premium UI similar to CRED/Zerodha/INDmoney

## What's Been Implemented (Feb 2026)

### Phase 1: MVP Core Modules ✅
- **Authentication**: JWT-based login/register/logout with httpOnly cookies, brute force protection, admin seeding
- **Dashboard**: Net Worth hero card, 4 metric cards (Income/Expense/MF/Stocks), Net Worth History area chart, Asset Allocation pie chart, Monthly Expenses bar chart, Recent Transactions, Quick Actions
- **Expense Tracker**: Add/delete/list expenses with 11 categories (Food, Travel, Shopping, Bills, Fuel, Insurance, Medical, Entertainment, Household, Education, Miscellaneous)
- **Income Tracker**: Add/delete/list income with 7 sources (Salary, Rent, Interest, Dividend, Freelance, Business, Other)
- **Mutual Funds Portfolio**: Add funds with AMC, Scheme, SIP/Lumpsum, Owner, Goal tracking, NAV, Units, Gain calculation
- **Stock Portfolio**: Add stocks with Ticker, Exchange (NSE/BSE), Quantity, Avg Price, Current Price, Sector
- **Family Member Switcher**: Dropdown in header for context switching
- **Sidebar Navigation**: 10 module links with active state highlighting
- **Design**: Dark theme, glassmorphism, framer-motion animations, phosphor icons

## Prioritized Backlog

### P0 (Next Iteration)
- Fixed Deposit Tracker (interest calculator, maturity reminder)
- PPF Tracker (yearly deposits, interest, maturity)
- Goals module (Retirement, House, Car with progress tracking)
- Transaction History unified ledger

### P1 (Third Iteration)
- Gold Tracker (Physical/ETF/SGB/Jewellery)
- Real Estate tracker
- Loan Tracker (Home/Car/Personal with amortization)
- Insurance Tracker (Life/Health/Vehicle/Property)
- Reports module (Monthly/Quarterly/Yearly PDF export)

### P2 (Future)
- Financial Calculators (SIP, Lumpsum, FD, EMI, PPF, Compound Interest, Inflation)
- AI Insights, Financial Health Score
- Notifications system
- Global search
- CSV/Excel import/export
- Real integrations (Yahoo Finance, Alpha Vantage, MF Central)
- Google Sheets sync
- Email reports

## Next Tasks List
1. Complete Fixed Deposit and PPF modules
2. Build unified Transaction History with filters
3. Implement Goals module with progress tracking
4. Add Reports with PDF export functionality
5. Integrate real financial data APIs (Yahoo Finance for stocks)

## Test Credentials
- Admin: admin@wealthdashboard.com / admin123
- Test User: user@test.com / user123
