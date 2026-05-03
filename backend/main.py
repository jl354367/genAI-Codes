from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from s3_service import S3Service
from typing import Optional

load_dotenv()

app = FastAPI(title="Monthly Expense Tracker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

s3_service = S3Service()


class ExpenseCreate(BaseModel):
    date: str
    category: str
    description: str
    amount: float


@app.get("/api/expenses")
async def get_expenses(month: Optional[str] = Query(None, description="Filter by month YYYY-MM")):
    try:
        return s3_service.get_expenses(month)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/summary")
async def get_summary(month: Optional[str] = Query(None, description="Filter by month YYYY-MM")):
    try:
        return s3_service.get_summary(month)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/expenses", status_code=201)
async def add_expense(expense: ExpenseCreate):
    try:
        s3_service.add_expense(expense.model_dump())
        return {"message": "Expense added successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
