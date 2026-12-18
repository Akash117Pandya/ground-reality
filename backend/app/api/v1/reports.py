from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.entities import Report

router = APIRouter()


@router.get("")
def list_reports(db: Session = Depends(get_db)):
    rows = db.query(Report).all()
    return [{"id": row.id, "title": row.title, "report_type": row.report_type, "status": row.status, "created_at": row.created_at.isoformat()} for row in rows]


@router.post("")
def create_report(title: str, report_type: str, db: Session = Depends(get_db)):
    report = Report(id=f"REP-{int(__import__('time').time())}", title=title, report_type=report_type, status="Completed")
    db.add(report)
    db.commit()
    return {"id": report.id, "status": report.status}