
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field, EmailStr

from app.database import get_db
from app.models.admin import Admin
from app.schemas.admin import AdminResponse
from app.security import require_admin, hash_password


router = APIRouter(
    prefix="/staff",
    tags=["Staff Management"],
    dependencies=[Depends(require_admin)]
)


# REQUEST SCHEMAS

class StaffCreate(BaseModel):
    username: str = Field(min_length=3, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class StaffPasswordUpdate(BaseModel):
    new_password: str = Field(min_length=8, max_length=128)


class StaffStatusUpdate(BaseModel):
    is_active: bool


# CREATE STAFF
@router.post("/", response_model=AdminResponse)
def create_staff(
    staff_data: StaffCreate,
    db: Session = Depends(get_db)
):
    existing_staff = db.query(Admin).filter(
        (Admin.username == staff_data.username) |
        (Admin.email == staff_data.email)
    ).first()

    if existing_staff:
        raise HTTPException(
            status_code=400,
            detail="Username or email already exists"
        )

    new_staff = Admin(
        username=staff_data.username,
        email=staff_data.email,
        hashed_password=hash_password(staff_data.password),
        role="staff",
        is_active=True
    )

    db.add(new_staff)
    db.commit()
    db.refresh(new_staff)

    return new_staff


# GET ALL STAFF
@router.get("/", response_model=list[AdminResponse])
def get_all_staff(db: Session = Depends(get_db)):

    return db.query(Admin).filter(
        Admin.role == "staff"
    ).order_by(Admin.id.desc()).all()


# ACTIVATE / DEACTIVATE STAFF
@router.patch("/{staff_id}/status", response_model=AdminResponse)
def update_staff_status(
    staff_id: int,
    status_data: StaffStatusUpdate,
    db: Session = Depends(get_db)
):

    staff = db.query(Admin).filter(
        Admin.id == staff_id,
        Admin.role == "staff"
    ).first()

    if not staff:
        raise HTTPException(
            status_code=404,
            detail="Staff account not found"
        )

    staff.is_active = status_data.is_active

    db.commit()
    db.refresh(staff)

    return staff


# RESET STAFF PASSWORD
@router.put("/{staff_id}/password")
def reset_staff_password(
    staff_id: int,
    password_data: StaffPasswordUpdate,
    db: Session = Depends(get_db)
):

    staff = db.query(Admin).filter(
        Admin.id == staff_id,
        Admin.role == "staff"
    ).first()

    if not staff:
        raise HTTPException(
            status_code=404,
            detail="Staff account not found"
        )

    staff.hashed_password = hash_password(
        password_data.new_password
    )

    db.commit()

    return {
        "message": "Staff password updated successfully"
    }


# DELETE STAFF
@router.delete("/{staff_id}")
def delete_staff(
    staff_id: int,
    db: Session = Depends(get_db)
):

    staff = db.query(Admin).filter(
        Admin.id == staff_id,
        Admin.role == "staff"
    ).first()

    if not staff:
        raise HTTPException(
            status_code=404,
            detail="Staff account not found"
        )

    db.delete(staff)
    db.commit()

    return {
        "message": "Staff account deleted successfully"
    }
