from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.entities import Issue

router = APIRouter()


@router.get("")
def list_issues(db: Session = Depends(get_db)):
    rows = db.query(Issue).all()
    return [{"id": row.id, "title": row.title, "category": row.category, "severity": row.severity, "status": row.status, "record_count": row.record_count} for row in rows]


@router.get("/trends")
def trends():
    return []


@router.get("/severity")
def severity():
    return {}


@router.get("/emerging")
def emerging():
    return []