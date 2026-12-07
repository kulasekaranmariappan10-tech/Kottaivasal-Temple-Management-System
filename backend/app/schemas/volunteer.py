from pydantic import BaseModel, Field
from datetime import date
from typing import Optional


class VolunteerCreate(BaseModel):
    volunteer_name: str = Field(min_length=2, max_length=150)

    mobile_number: str = Field(min_length=10, max_length=15)

    address: Optional[str] = None

    responsibility: str = Field(min_length=2, max_length=150)

    joining_date: date

    status: str = "Active"


class VolunteerResponse(VolunteerCreate):
    id: int

    model_config = {"from_attributes": True}