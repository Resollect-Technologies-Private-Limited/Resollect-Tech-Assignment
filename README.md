# Loan Management Dashboard — Tech Assignment

A full-stack Loan Management Dashboard built with React and Express. This application contains **10 intentional bugs** for you to find and fix.

## Tech Stack

- **Frontend:** React (Create React App)
- **Backend:** Express.js
- **Database:** SQLite (in-memory, auto-seeded on every server start)

---

## Environment Setup

### Prerequisites

| Requirement | Minimum Version | Check Command |
|-------------|----------------|---------------|
| **Node.js** | v16 or higher | `node -v` |
| **npm** | v8 or higher | `npm -v` |
| **Git** | Any recent version | `git --version` |

> If you don't have Node.js installed, download it from [nodejs.org](https://nodejs.org/) (LTS recommended).

### Step 1 — Clone the Repository

```bash
git clone <repository-url>
cd Tech-Assignment
```

### Step 2 — Install Dependencies

This single command installs packages for the root, server, and client:

```bash
npm run install-all
```

This runs `npm install` in three directories:
- **Root** — installs `concurrently` (runs both servers together)
- **`server/`** — installs Express, SQLite, CORS
- **`client/`** — installs React, React Router

> **Troubleshooting:** If you get permission errors, try `sudo npm run install-all` on macOS/Linux. On Windows, run the terminal as Administrator.

### Step 3 — Start the Application

```bash
npm start
```

This starts **two servers simultaneously**:

| Server | URL | Description |
|--------|-----|-------------|
| React (frontend) | [http://localhost:3000](http://localhost:3000) | Opens automatically in your browser |
| Express (backend) | [http://localhost:5000](http://localhost:5000) | API server (the React app proxies requests here) |

> **macOS users:** If port 5000 is taken (macOS AirPlay Receiver uses it), either:
> - Disable AirPlay Receiver in **System Settings > General > AirDrop & Handoff**, or
> - Change the server port: edit `server/index.js` and `client/package.json` proxy field

You should see output like:

```
Server running on port 5000
Seeded: 50 borrowers, 75 loans, 500+ payments
```

The React app will open at **http://localhost:3000** showing the Loan Portfolio page.

### Step 4 — Explore the App

The app has two pages:

1. **Portfolio Page (`/`)** — The main dashboard
   - Stats cards at the top (Total Loans, Total Principal, etc.)
   - Search bar to find loans by borrower name or loan number
   - Status filter dropdown (Active, Closed, Default, Pending)
   - Sortable loan table (click column headers)
   - Pagination at the bottom

2. **Loan Detail Page (`/loans/:id`)** — Click any row in the table
   - Back button to return to Portfolio
   - Loan summary card (principal, outstanding, EMI, tenure, dates)
   - Borrower information card (name, email, phone, address, credit score)
   - Payment history table with pagination

---

## Your Task

This application has **10 bugs** (2 Easy, 4 Medium, 4 Hard) hidden across the frontend and backend. Your job is to:

1. **Explore the app** — interact with every feature (search, filter, sort, paginate, navigate)
2. **Identify each bug** — use the symptom table below as your guide
3. **Fix each bug** — make the minimal code change that resolves the issue
4. **Document your fixes** — explain the root cause and your solution for each

### Where to Look

Bugs are spread across both frontend and backend. Pay attention to:

- **Filtering and searching** behaviour
- **Data formatting** and display
- **Sorting** logic
- **Navigation** edge cases
- **Pagination** accuracy
- **Data relationships** between tables
- **Financial calculations**
- **Dashboard statistics**

### How to Approach

1. **Start with Easy bugs** — they build familiarity with the codebase
2. **Use browser DevTools** — the Console and Network tabs are your best friends
3. **Read the code** — each bug is in a single file with a focused root cause
4. **Test your fixes** — after each fix, verify the symptom is resolved

### Submission Format

Create a file called `SOLUTIONS.md` in the project root. For each bug, provide:

- **Bug number and title**
- **What was the issue** — describe the problem you found
- **How you fixed it** — explain the change you made and why it resolves the issue

---

## Project Structure

```
Tech-Assignment/
├── README.md                    # This file
├── package.json                 # Root scripts (install-all, start)
├── server/
│   ├── index.js                 # Express entry point (port 5000)
│   ├── db/
│   │   ├── database.js          # SQLite connection + table creation
│   │   └── seed.js              # Generates 50 borrowers, 75 loans, 500+ payments
│   └── routes/
│       ├── loans.js             # /api/loans, /api/loans/:id, /api/loans/stats
│       └── payments.js          # /api/loans/:id/payments
├── client/
│   ├── package.json             # React dependencies + proxy config
│   ├── public/index.html
│   └── src/
│       ├── index.js             # React entry point
│       ├── App.js               # BrowserRouter + route definitions
│       ├── App.css              # All styles
│       ├── api/loanApi.js       # Fetch wrapper functions for all endpoints
│       ├── components/
│       │   ├── Layout.js        # Header + content wrapper
│       │   ├── Pagination.js    # Page navigation component
│       │   ├── SearchBar.js     # Search input component
│       │   ├── StatusFilter.js  # Status dropdown component
│       │   └── LoanTable.js     # Sortable loan table component
│       ├── pages/
│       │   ├── Portfolio.js     # Main dashboard (search, filter, sort, paginate)
│       │   └── LoanDetail.js    # Single loan view + borrower + payments
│       └── utils/
│           └── formatters.js    # Currency, date, and percentage formatting
```

## API Reference

| Method | Path | Description | Query Params |
|--------|------|-------------|--------------|
| GET | `/api/loans` | List loans (paginated) | `page`, `limit`, `search`, `status`, `sortBy`, `sortOrder` |
| GET | `/api/loans/stats` | Portfolio summary statistics | — |
| GET | `/api/loans/:id` | Single loan with borrower info | — |
| GET | `/api/loans/:id/payments` | Payment history for a loan | `page`, `limit` |

You can test API endpoints directly in the browser or with curl:

```bash
# List loans
curl http://localhost:5000/api/loans

# Get loan #1 with borrower info
curl http://localhost:5000/api/loans/1

# Get payment history for loan #1
curl http://localhost:5000/api/loans/1/payments

# Get portfolio stats
curl http://localhost:5000/api/loans/stats

# Filter by status
curl "http://localhost:5000/api/loans?status=Active"

# Search by name
curl "http://localhost:5000/api/loans?search=Sharma"

# Sort by principal amount
curl "http://localhost:5000/api/loans?sortBy=loans.principal_amount&sortOrder=asc"
```

## Database

The database is **SQLite in-memory** — it resets every time the server restarts. No setup required. The server automatically creates tables and seeds data on startup:

- **50 borrowers** (Indian names, emails, phones, addresses, credit scores)
- **75 loans** (various principals, rates, tenures, statuses)
- **500+ payments** (across all loans, with various statuses)

### Schema

| Table | Key Columns |
|-------|-------------|
| `borrowers` | id, name, email, phone, address, credit_score |
| `loans` | id, borrower_id, loan_number, principal_amount, interest_rate, tenure_months, emi_amount, status, outstanding_amount |
| `payments` | id, loan_id, amount, payment_date, due_date, status, transaction_id |

Loan statuses: `Active`, `Closed`, `Default`, `Pending`
Payment statuses: `Completed`, `Pending`, `Overdue`, `Failed`

---

## Tips

- Each bug has a **single, focused fix** — you shouldn't need to rewrite large sections of code
- Bugs span **both frontend and backend** — don't just look at React components
- The **Network tab** in DevTools shows exactly what the API returns vs. what the UI displays
- The **Console tab** may reveal silent errors that hint at bugs
- For EMI verification, the standard formula is: `EMI = P * r * (1+r)^n / ((1+r)^n - 1)` where `P` = principal, `r` = monthly interest rate, `n` = tenure in months
- **Restarting the server** gives you fresh seed data if needed (`Ctrl+C` then `npm start`)
