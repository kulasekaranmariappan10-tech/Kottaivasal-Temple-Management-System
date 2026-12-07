from sqlalchemy import Column, Integer, String, Date, Text, DateTime
from sqlalchemy.sql import func

from app.database import Base


class Festival(Base):
    __tablename__ = "festivals"

    id = Column(Integer, primary_key=True, index=True)
    festival_name = Column(String(200), nullable=False)
    festival_name_tamil = Column(String(200), nullable=True)
    festival_date = Column(Date, nullable=False)
    description = Column(Text, nullable=True)
    location = Column(String(200), nullable=True)
    status = Column(String(30), default="Upcoming", nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )