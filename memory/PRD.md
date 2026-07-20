# Wealth Dashboard - Personal Finance Management Application

## Original Problem Statement
Build a production-ready Personal Finance Management Web Application - a complete Wealth Dashboard for Indian families. Not just an expense tracker but a comprehensive financial hub covering all wealth aspects (Dashboard, Expenses, Income, Mutual Funds, Stocks, FDs, PPF, Gold, Real Estate, Loans, Insurance, Goals, Reports, Analytics, Family Members).

## Architecture
- **Frontend**: React 19, TailwindCSS, Shadcn UI, React Router, TanStack Query, Framer Motion, Recharts, @phosphor-icons/react, jsPDF
- **Backend**: FastAPI, MongoDB (motor), JWT Authentication with httpOnly cookies, Alpha Vantage integration (stub)
- **Design**: Dark theme with emerald-tinted black (#060908), Amber accent (#FBBF24), Outfit font for headings, Inter for body, glassmorphism

## User Personas
- Indian family head managing wealth for entire family
- Individual investor tracking personal finances

### Iteration 5 (Feb 2026) - Stock SIP + SIP Day of Month
- **Stock SIP support** (parity with MFs): investment_type Lumpsum/SIP, sip_amount, sip_frequency (Monthly/Quarterly/Yearly).
- **SIP Day of Month field (1-31)** on both Stocks and Mutual Funds. Frontend auto-computes `next_sip_date` from `sip_day + sip_frequency` using `sipUtils.computeNextSipDate` (handles Feb/short-month rollover).
- List UI shows cadence label like "5th of every month" via `sipCadenceLabel`.
- MutualFunds page: added missing Purchase NAV input + full SIP form (previously had SIP in state but no UI).
- Form state resets after successful add on both pages.
- Backend `/api/notifications/upcoming` aggregates Stock SIPs alongside MF SIPs, FD maturity, insurance renewals.
- Bug fixed: Stocks.js JSX had duplicated closing block after `export default` causing full frontend compile failure.
- Test coverage: TestSipDayField (12 pytest cases: persist Stocks/MFs sip_day, reject 0/32/-1/40/100). Iterations 7/8/9 all green.

### Iteration 4 (Feb 2026) - Calculators + Theme Toggle
- **3 New Calculators**: Retirement Planner (corpus + monthly SIP based on inflation & pre/post return rates), Emergency Fund (target + shortfall + progress with save-months countdown), Net Worth Forecast (compounded + SIP with 5-year milestones)
- **Dark/Light Mode Toggle**: Sun/Moon icon in Header, persisted in localStorage, CSS attribute-based overrides (`[data-theme='light']`) so all 17 pages switch instantly without refactoring
- Calculators tab count: 9 (SIP, Lumpsum, FD, EMI, PPF, Inflation, Retirement, Emergency, Forecast)
- ThemeProvider wraps entire app (works on login/register too)

## What's Been Implemented

### Iteration 1 - MVP Core
- JWT Authentication, Dashboard, Expenses, Income, Mutual Funds, Stocks

### Iteration 2 - Bug Fix
- Fixed KeyError 'id' in authenticated routes

### Iteration 3 (Feb 2026) - Full Expansion (Current)
**P0 Modules Added:**
- Fixed Deposits (with auto-maturity calculator)
- PPF Accounts (yearly deposits, current balance, interest rate)
- Financial Goals (target, progress, priority, monthly SIP requirement)
- Unified Transaction History (with search and type filter)

**P1 Modules Added:**
- Loans (Home/Car/Personal with EMI and progress tracking)
- Insurance (Life/Health/Vehicle/Property with renewal alerts)
- Real Estate (Property portfolio with rental income tracking)
- Gold (Physical/ETF/SGB/Jewellery/Digital)

**P2 Modules Added:**
- Reports Page (5 report types, client-side PDF generation via jsPDF/autotable)
- Analytics Page (Financial Health Score 0-100 with savings/debt/investment ratios)
- Notifications Page (Upcoming SIPs, FD maturity, Insurance renewals within 30 days)
- Financial Calculators (6 tabs: SIP, Lumpsum, FD, EMI, PPF, Inflation)

**Integrations:**
- Alpha Vantage API stubs at /api/market/quote/{symbol} and /api/market/search (returns note when key='demo')

**Dashboard Enhancement:**
- Now uses /api/dashboard/full-summary
- Shows all 9 asset class cards: Income, Expense, MF, Stocks, FD, PPF, Real Estate, Gold, Loan Outstanding
- Sidebar reorganized into 5 groups: Overview, Income & Expenses, Investments, Liabilities & Protection, Tools

## Backend Endpoints
- Auth: /api/auth/register, /login, /me, /logout
- Core: /api/expenses, /income, /mutual-funds, /stocks (GET/POST/DELETE)
- Assets: /api/fixed-deposits, /ppf, /goals, /loans, /insurance, /real-estate, /gold (GET/POST/DELETE via build_crud_routes helper)
- Family: /api/family-members
- Dashboard: /api/dashboard/summary, /full-summary, /expense-by-category, /asset-allocation
- Unified: /api/transactions/all, /api/notifications
- Market: /api/market/quote/{symbol}, /api/market/search (Alpha Vantage)

## Backlog

### P2 Remaining
- Enable real Alpha Vantage integration (user needs to provide API key at /api/market)
- Financial calculators: Retirement, Emergency Fund, Compound Interest, Net Worth Forecast
- CSV/Excel import/export
- Bulk upload, document upload

### Future
- MF Central integration (requires PAN-based auth)
- Google Sheets sync
- Push notifications
- AI insights and recommendations
- Watchlist / favorites
- Dark/Light mode toggle (currently dark only)

## Test Credentials
- Admin: admin@wealthdashboard.com / admin123
- Test User: user@test.com / user123

## Test Results
- Iteration 3: Backend 41/41 tests (100%), Frontend 17/17 routes (100%)
