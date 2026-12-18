from datetime import datetime

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.entities import Complaint

router = APIRouter()


class ComplaintCreate(BaseModel):
    issue_category: str
    constituency_id: str
    ward: str
    status: str = "Pending"


@router.get("")
def list_complaints(db: Session = Depends(get_db)):
    rows = db.query(Complaint).all()
    return [{"id": row.id, "issue_category": row.issue_category, "constituency_id": row.constituency_id, "ward": row.ward, "status": row.status, "reported_at": row.reported_at.isoformat()} for row in rows]


@router.get("/summary")
def summary(db: Session = Depends(get_db)):
    rows = db.query(Complaint).all()
    pending = sum(1 for row in rows if row.status not in {"Resolved", "Closed", "Rejected"})
    resolved = sum(1 for row in rows if row.status in {"Resolved", "Closed"})
    return {"total": len(rows), "pending": pending, "resolved": resolved, "resolution_rate": (resolved / len(rows) * 100) if rows else 0}


@router.post("")
def create_complaint(payload: ComplaintCreate, db: Session = Depends(get_db)):
    complaint = Complaint(
        id=f"CMP-{datetime.utcnow().timestamp()}",
        issue_category=payload.issue_category,
        constituency_id=payload.constituency_id,
        ward=payload.ward,
        status=payload.status,
        reported_at=datetime.utcnow(),
    )
    db.add(complaint)
    db.commit()
    return {"id": complaint.id, "status": complaint.status}