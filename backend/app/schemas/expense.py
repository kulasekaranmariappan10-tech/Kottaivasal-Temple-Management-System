from pydantic import BaseModel, Field
from decimal import Decimal
from datetime import date
from typing import Optional


class ExpenseCreate(BaseModel):

    expense_title: str = Field(
        min_length=2,
        max_length=200
    )

    expense_category: str = Field(
        min_length=2,
        max_length=100
    )

    amount: Decimal = Field(gt=0)

    payment_mode: str

    expense_date: date

    description: Optional[str] = None

    bill_number: Optional[str] = None


class ExpenseResponse(ExpenseCreate):

    id: int

    model_config = {
        "from_attributes": True
    }