from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.festival import Festival
from app.schemas.festival import FestivalCreate, FestivalResponse
from app.security import require_admin

router = APIRouter(
    prefix="/festivals",
    tags=["Festivals"]
)


# PUBLIC: GET FESTIVALS WITHOUT LOGIN
@router.get("/public", response_model=list[FestivalResponse])
def get_public_festivals(db: Session = Depends(get_db)):
    return (
        db.query(Festival)
        .order_by(Festival.festival_date)
        .all()
    )


# ADMIN: GET ALL FESTIVALS
@router.get(
    "/",
    response_model=list[FestivalResponse],
    dependencies=[Depends(require_admin)]
)
def get_festivals(db: Session = Depends(get_db)):
    return (
        db.query(Festival)
        .order_by(Festival.festival_date)
        .all()
    )


# ADMIN: CREATE FESTIVAL
@router.post(
    "/",
    response_model=FestivalResponse,
    dependencies=[Depends(require_admin)]
)
def create_festival(
    festival: FestivalCreate,
    db: Session = Depends(get_db)
):
    new_festival = Festival(**festival.model_dump())
    db.add(new_festival)
    db.commit()
    db.refresh(new_festival)
    return new_festival


# ADMIN: GET FESTIVAL BY ID
@router.get(
    "/{festival_id}",
    response_model=FestivalResponse,
    dependencies=[Depends(require_admin)]
)
def get_festival(festival_id: int, db: Session = Depends(get_db)):
    festival = db.query(Festival).filter(
        Festival.id == festival_id
    ).first()

    if not festival:
        raise HTTPException(status_code=404, detail="Festival not found")

    return festival


# ADMIN: UPDATE FESTIVAL
@router.put(
    "/{festival_id}",
    response_model=FestivalResponse,
    dependencies=[Depends(require_admin)]
)
def update_festival(
    festival_id: int,
    updated_data: FestivalCreate,
    db: Session = Depends(get_db)
):
    festival = db.query(Festival).filter(
        Festival.id == festival_id
    ).first()

    if not festival:
        raise HTTPException(status_code=404, detail="Festival not found")

    for key, value in updated_data.model_dump().items():
        setattr(festival, key, value)

    db.commit()
    db.refresh(festival)
    return festival


# ADMIN: DELETE FESTIVAL
@router.delete(
    "/{festival_id}",
    dependencies=[Depends(require_admin)]
)
def delete_festival(festival_id: int, db: Session = Depends(get_db)):
    festival = db.query(Festival).filter(
        Festival.id == festival_id
    ).first()

    if not festival:
        raise HTTPException(status_code=404, detail="Festival not found")

    db.delete(festival)
    db.commit()

    return {"message": "Festival deleted successfully"}