from sqlalchemy import Column, Integer, String, Text
from app.database import Base


class Temple(Base):
    __tablename__ = "temples"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    location = Column(String(300), nullable=False)
    description = Column(Text, nullable=True)
    contact_number = Column(String(15), nullable=True)
    email = Column(String(150), nullable=True)
    address = Column(Text, nullable=True)