from pydantic import BaseModel, Field
from decimal import Decimal


class DonationCreate(BaseModel):
    donor_name: str = Field(min_length=2, max_length=150)
    mobile_number: str = Field(min_length=10, max_length=15)
    donation_category: str
    amount: Decimal = Field(gt=0)
    payment_mode: str


class DonationResponse(DonationCreate):
    id: int
    receipt_number: str

    model_config = {"from_attributes": True}