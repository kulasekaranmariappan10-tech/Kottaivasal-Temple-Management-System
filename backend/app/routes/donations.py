from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from sqlalchemy import func, case
from datetime import datetime, date
import uuid

from app.database import get_db
from app.models.donation import Donation
from app.schemas.donation import DonationCreate
from app.services.receipt import generate_donation_receipt
from app.security import get_current_admin


# =====================================
# DONATION ROUTER - JWT SECURITY
# =====================================

router = APIRouter(
    prefix="/donations",
    tags=["Donations"],
    dependencies=[Depends(get_current_admin)]
)


# =====================================
# CREATE DONATION
# =====================================

@router.post("/")
def create_donation(
    donation: DonationCreate,
    db: Session = Depends(get_db)
):
    try:
        receipt_number = (
            "KKT-"
            + datetime.now().strftime("%Y%m%d")
            + "-"
            + uuid.uuid4().hex[:6].upper()
        )

        new_donation = Donation(
            receipt_number=receipt_number,
            donor_name=donation.donor_name,
            mobile_number=donation.mobile_number,
            donation_category=donation.donation_category,
            amount=donation.amount,
            payment_mode=donation.payment_mode
        )

        db.add(new_donation)
        db.commit()
        db.refresh(new_donation)

        return {
            "message": "Donation saved successfully",
            "receipt_number": new_donation.receipt_number,
            "donor_name": new_donation.donor_name,
            "amount": str(new_donation.amount)
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to save donation"
        )


# =====================================
# GET DONATION HISTORY
# =====================================

@router.get("/")
def get_donations(
    db: Session = Depends(get_db)
):
    donations = db.query(Donation).order_by(
        Donation.id.desc()
    ).all()

    return {
        "total_donations": len(donations),
        "donations": [
            {
                "id": item.id,
                "receipt_number": item.receipt_number,
                "donor_name": item.donor_name,
                "mobile_number": item.mobile_number,
                "category": item.donation_category,
                "amount": str(item.amount),
                "payment_mode": item.payment_mode,
                "date": item.created_at
            }
            for item in donations
        ]
    }


# =====================================
# DONATION DASHBOARD SUMMARY
# =====================================

@router.get("/dashboard/summary")
def donation_dashboard(
    db: Session = Depends(get_db)
):
    total_donations = db.query(
        func.count(Donation.id)
    ).scalar() or 0

    total_amount = db.query(
        func.coalesce(func.sum(Donation.amount), 0)
    ).scalar()

    cash_amount = db.query(
        func.coalesce(
            func.sum(
                case(
                    (
                        func.lower(Donation.payment_mode) == "cash",
                        Donation.amount
                    ),
                    else_=0
                )
            ),
            0
        )
    ).scalar()

    upi_amount = db.query(
        func.coalesce(
            func.sum(
                case(
                    (
                        func.lower(Donation.payment_mode) == "upi",
                        Donation.amount
                    ),
                    else_=0
                )
            ),
            0
        )
    ).scalar()

    today_donations = db.query(
        func.count(Donation.id)
    ).filter(
        func.date(Donation.created_at) == date.today()
    ).scalar() or 0

    today_amount = db.query(
        func.coalesce(func.sum(Donation.amount), 0)
    ).filter(
        func.date(Donation.created_at) == date.today()
    ).scalar()

    category_report = db.query(
        Donation.donation_category,
        func.count(Donation.id),
        func.sum(Donation.amount)
    ).group_by(
        Donation.donation_category
    ).all()

    return {
        "dashboard": {
            "total_donations": total_donations,
            "total_amount": str(total_amount),
            "cash_amount": str(cash_amount),
            "upi_amount": str(upi_amount),
            "today_donations": today_donations,
            "today_amount": str(today_amount)
        },
        "category_report": [
            {
                "category": category,
                "donations": count,
                "amount": str(amount or 0)
            }
            for category, count, amount in category_report
        ]
    }


# =====================================
# DOWNLOAD DONATION RECEIPT
# =====================================

@router.get("/{donation_id}/receipt")
def download_receipt(
    donation_id: int,
    db: Session = Depends(get_db)
):
    donation = db.query(Donation).filter(
        Donation.id == donation_id
    ).first()

    if donation is None:
        raise HTTPException(
            status_code=404,
            detail="Donation not found"
        )

    pdf_path = generate_donation_receipt(donation)

    return FileResponse(
        path=pdf_path,
        media_type="application/pdf",
        filename=f"{donation.receipt_number}.pdf"
    )


# =====================================
# PRINT DONATION RECEIPT
# =====================================

@router.get("/{donation_id}/print")
def print_donation_receipt(
    donation_id: int,
    db: Session = Depends(get_db)
):
    donation = db.query(Donation).filter(
        Donation.id == donation_id
    ).first()

    if donation is None:
        raise HTTPException(
            status_code=404,
            detail="Donation not found"
        )

    pdf_path = generate_donation_receipt(donation)

    return FileResponse(
        path=pdf_path,
        media_type="application/pdf",
        headers={
            "Content-Disposition": "inline"
        }
    )