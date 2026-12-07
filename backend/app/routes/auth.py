from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.admin import Admin
from app.schemas.admin import (
    AdminLogin,
    AdminResponse,
    TokenResponse
)
from app.security import (
    verify_password,
    create_access_token,
    get_current_admin
)

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# ADMIN LOGIN
@router.post("/login", response_model=TokenResponse)
def login_admin(
    login_data: AdminLogin,
    db: Session = Depends(get_db)
):
    username = login_data.username.strip()

    admin = db.query(Admin).filter(
        Admin.username == username
    ).first()

    if not admin:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password"
        )

    try:
        password_valid = verify_password(
            login_data.password,
            admin.hashed_password
        )
    except Exception:
        password_valid = False

    if not password_valid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password"
        )

    if not admin.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive"
        )

    access_token = create_access_token(
        data={
            "sub": admin.username,
            "role": admin.role
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


# CURRENT ADMIN PROFILE
@router.get("/me", response_model=AdminResponse)
def get_admin_profile(
    current_admin: Admin = Depends(get_current_admin)
):
    return current_admin