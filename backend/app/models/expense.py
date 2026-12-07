from sqlalchemy import Column, Integer, String, Numeric, Date, DateTime, Text
from sqlalchemy.sql import func
from app.database import Base


class Expense(Base):
    __tablename__ = "expenses"

    id = Column(Integer, primary_key=True, index=True)

    expense_title = Column(String(200), nullable=False)

    expense_category = Column(String(100), nullable=False)

    amount = Column(Numeric(12, 2), nullable=False)

    payment_mode = Column(String(30), nullable=False)

    expense_date = Column(Date, nullable=False)

    description = Column(Text, nullable=True)

    bill_number = Column(String(100), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )