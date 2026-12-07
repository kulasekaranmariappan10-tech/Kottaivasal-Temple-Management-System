
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.expense import Expense
from app.schemas.expense import ExpenseCreate, ExpenseResponse
from app.security import get_current_admin, require_admin


router = APIRouter(
    prefix="/expenses",
    tags=["Expenses"],
    dependencies=[Depends(get_current_admin)]
)


# GET ALL EXPENSES - ADMIN & STAFF
@router.get("/", response_model=list[ExpenseResponse])
def get_expenses(db: Session = Depends(get_db)):

    expenses = (
        db.query(Expense)
        .order_by(Expense.id.desc())
        .all()
    )

    return expenses


# ADD NEW EXPENSE - ADMIN & STAFF
@router.post("/", response_model=ExpenseResponse)
def create_expense(
    expense_data: ExpenseCreate,
    db: Session = Depends(get_db)
):

    new_expense = Expense(
        **expense_data.model_dump()
    )

    db.add(new_expense)
    db.commit()
    db.refresh(new_expense)

    return new_expense


# GET EXPENSE BY ID - ADMIN & STAFF
@router.get("/{expense_id}", response_model=ExpenseResponse)
def get_expense(
    expense_id: int,
    db: Session = Depends(get_db)
):

    expense = db.query(Expense).filter(
        Expense.id == expense_id
    ).first()

    if not expense:
        raise HTTPException(
            status_code=404,
            detail="Expense not found"
        )

    return expense


# UPDATE EXPENSE - ADMIN ONLY
@router.put(
    "/{expense_id}",
    response_model=ExpenseResponse,
    dependencies=[Depends(require_admin)]
)
def update_expense(
    expense_id: int,
    expense_data: ExpenseCreate,
    db: Session = Depends(get_db)
):

    expense = db.query(Expense).filter(
        Expense.id == expense_id
    ).first()

    if not expense:
        raise HTTPException(
            status_code=404,
            detail="Expense not found"
        )

    for key, value in expense_data.model_dump().items():
        setattr(expense, key, value)

    db.commit()
    db.refresh(expense)

    return expense


# DELETE EXPENSE - ADMIN ONLY
@router.delete(
    "/{expense_id}",
    dependencies=[Depends(require_admin)]
)
def delete_expense(
    expense_id: int,
    db: Session = Depends(get_db)
):

    expense = db.query(Expense).filter(
        Expense.id == expense_id
    ).first()

    if not expense:
        raise HTTPException(
            status_code=404,
            detail="Expense not found"
        )

    db.delete(expense)
    db.commit()

    return {
        "message": "Expense deleted successfully"
    }
