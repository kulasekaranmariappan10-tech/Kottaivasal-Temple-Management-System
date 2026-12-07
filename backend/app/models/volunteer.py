from sqlalchemy import Column, Integer, String, Date, DateTime
from sqlalchemy.sql import func

from app.database import Base


class Volunteer(Base):
    __tablename__ = "volunteers"

    id = Column(Integer, primary_key=True, index=True)

    volunteer_name = Column(String(150), nullable=False)

    mobile_number = Column(String(15), nullable=False)

    address = Column(String(300), nullable=True)

    responsibility = Column(String(150), nullable=False)

    joining_date = Column(Date, nullable=False)

    status = Column(String(30), default="Active", nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )