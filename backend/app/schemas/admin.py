from pydantic import BaseModel, Field, EmailStr
from typing import Optional
from datetime import datetime


# Admin Registration
class AdminCreate(BaseModel):

    username: str = Field(
        min_length=3,
        max_length=100
    )

    email: EmailStr

    password: str = Field(
        min_length=8,
        max_length=128
    )

    role: str = "admin"


# Admin Login
class AdminLogin(BaseModel):

    username: str

    password: str


# Admin Response
class AdminResponse(BaseModel):

    id: int
    username: str
    email: EmailStr
    role: str
    is_active: bool
    created_at: Optional[datetime] = None

    model_config = {
        "from_attributes": True
    }


# JWT Token Response
class TokenResponse(BaseModel):

    access_token: str
    token_type: str = "bearer"