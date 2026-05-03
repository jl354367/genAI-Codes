# Monthly Expense Tracker

A full-stack web application for tracking monthly expenses. The React frontend visualises spending by category and lists all transactions; the FastAPI backend reads and writes a CSV file stored in AWS S3.

## Architecture

```
Browser (React + Recharts)  →  FastAPI backend  →  AWS S3 (expenses.csv)
        localhost:3000              localhost:8000
```

## Project Structure

```
expense-tracker/
├── backend/
│   ├── main.py           FastAPI routes
│   ├── s3_service.py     S3 read / write helpers
│   ├── seed_s3.py        One-time script to upload sample data
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── MonthSelector.jsx
│   │   │   ├── ExpenseSummaryCard.jsx
│   │   │   ├── CategoryBreakdown.jsx   (donut chart)
│   │   │   ├── ExpenseTable.jsx        (sortable)
│   │   │   └── AddExpenseForm.jsx      (modal)
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── expenses.csv           Sample data (25 rows)
└── README.md
```

---

## Prerequisites

| Tool | Minimum version |
|------|----------------|
| Python | 3.10+ |
| Node.js | 18+ |
| AWS account | — |

Your IAM user / role needs these S3 permissions on the bucket:
`s3:GetObject`, `s3:PutObject`, `s3:ListBucket`

---

## 1 — Configure AWS credentials

```bash
cd backend
copy .env.example .env      # Windows
# cp .env.example .env      # macOS / Linux
```

Edit `.env` with your real values:

```env
BUCKET_NAME=your-s3-bucket-name
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=wJalrX...
AWS_REGION=us-east-1
```

---

## 2 — Seed the S3 bucket with sample data

Run this once to upload `expenses.csv` to your bucket:

```bash
cd backend
pip install boto3 python-dotenv
python seed_s3.py
```

Expected output:
```
Uploaded expenses.csv -> s3://your-bucket/expenses.csv
```

---

## 3 — Run the backend

```bash
cd backend

# Create and activate a virtual environment
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS / Linux

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

- API base: http://localhost:8000
- Interactive docs (Swagger): http://localhost:8000/docs

---

## 4 — Run the frontend

```bash
cd frontend
npm install
npm start
```

The app opens at **http://localhost:3000**.

---

## API Reference

| Method | Endpoint | Query params | Description |
|--------|----------|--------------|-------------|
| GET | `/api/expenses` | `month=YYYY-MM` (optional) | List expenses |
| GET | `/api/summary` | `month=YYYY-MM` (optional) | Totals per category |
| POST | `/api/expenses` | — | Append a new expense |

### POST `/api/expenses` — request body

```json
{
  "date": "2026-05-10",
  "category": "Food",
  "description": "Grocery shopping",
  "amount": 87.45
}
```

### Response — GET `/api/summary`

```json
[
  { "category": "Food",          "total": 277.25 },
  { "category": "Transport",     "total": 120.00 },
  { "category": "Utilities",     "total": 253.00 },
  { "category": "Entertainment", "total": 150.96 },
  { "category": "Health",        "total": 259.10 }
]
```

---

## Sample data

`expenses.csv` contains 25 rows spread across **March, April, and May 2026** in five categories: Food, Transport, Utilities, Entertainment, Health.  The app defaults to the current month on load.

---

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| `NoCredentialsError` | Check `.env` values and that the file is in `backend/` |
| `NoSuchBucket` | Verify `BUCKET_NAME` and that the bucket exists in `AWS_REGION` |
| CORS error in browser | Confirm the backend is on port 8000 and CORS origin matches port 3000 |
| Blank chart | Select a month that has data (e.g. May 2026) |
