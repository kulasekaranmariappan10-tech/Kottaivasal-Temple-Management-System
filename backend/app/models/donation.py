from sqlalchemy import Column, Integer, String, Numeric, DateTime
from sqlalchemy.sql import func
from app.database import Base


class Donation(Base):
    __tablename__ = "donations"

    id = Column(Integer, primary_key=True, index=True)

    receipt_number = Column(String(50), unique=True, nullable=False)

    donor_name = Column(String(150), nullable=False)

    mobile_number = Column(String(15), nullable=False)

    donation_category = Column(String(100), nullable=False)

    amount = Column(Numeric(10, 2), nullable=False)

    payment_mode = Column(String(50), nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())