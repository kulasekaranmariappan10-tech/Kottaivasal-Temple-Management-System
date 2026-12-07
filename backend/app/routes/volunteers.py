
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.volunteer import Volunteer
from app.schemas.volunteer import VolunteerCreate, VolunteerResponse
from app.security import require_admin


router = APIRouter(
    prefix="/volunteers",
    tags=["Volunteers"],
    dependencies=[Depends(require_admin)]
)


# GET - View all volunteers
@router.get("/", response_model=list[VolunteerResponse])
def get_volunteers(db: Session = Depends(get_db)):
    return db.query(Volunteer).order_by(Volunteer.id.desc()).all()


# POST - Add new volunteer
@router.post("/", response_model=VolunteerResponse)
def create_volunteer(
    volunteer: VolunteerCreate,
    db: Session = Depends(get_db)
):
    new_volunteer = Volunteer(**volunteer.model_dump())

    db.add(new_volunteer)
    db.commit()
    db.refresh(new_volunteer)

    return new_volunteer


# GET - View one volunteer
@router.get("/{volunteer_id}", response_model=VolunteerResponse)
def get_volunteer(
    volunteer_id: int,
    db: Session = Depends(get_db)
):
    volunteer = db.query(Volunteer).filter(
        Volunteer.id == volunteer_id
    ).first()

    if volunteer is None:
        raise HTTPException(
            status_code=404,
            detail="Volunteer not found"
        )

    return volunteer


# PUT - Update volunteer
@router.put("/{volunteer_id}", response_model=VolunteerResponse)
def update_volunteer(
    volunteer_id: int,
    updated_data: VolunteerCreate,
    db: Session = Depends(get_db)
):
    volunteer = db.query(Volunteer).filter(
        Volunteer.id == volunteer_id
    ).first()

    if volunteer is None:
        raise HTTPException(
            status_code=404,
            detail="Volunteer not found"
        )

    for key, value in updated_data.model_dump().items():
        setattr(volunteer, key, value)

    db.commit()
    db.refresh(volunteer)

    return volunteer


# DELETE - Remove volunteer
@router.delete("/{volunteer_id}")
def delete_volunteer(
    volunteer_id: int,
    db: Session = Depends(get_db)
):
    volunteer = db.query(Volunteer).filter(
        Volunteer.id == volunteer_id
    ).first()

    if volunteer is None:
        raise HTTPException(
            status_code=404,
            detail="Volunteer not found"
        )

    db.delete(volunteer)
    db.commit()

    return {
        "message": "Volunteer deleted successfully"
    }
