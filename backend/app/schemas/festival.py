from pydantic import BaseModel, Field
from datetime import date
from typing import Optional


class FestivalCreate(BaseModel):

    festival_name: str = Field(
        min_length=2,
        max_length=200
    )

    festival_name_tamil: Optional[str] = None

    festival_date: date

    description: Optional[str] = None

    location: Optional[str] = None

    status: str = "Upcoming"


class FestivalResponse(FestivalCreate):

    id: int

    model_config = {
        "from_attributes": True
    }