from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.entities import Pipeline

router = APIRouter()


@router.get("")
def list_pipelines(db: Session = Depends(get_db)):
    rows = db.query(Pipeline).all()
    return [{"id": row.id, "name": row.name, "status": row.status, "last_execution": row.last_execution.isoformat() if row.last_execution else None} for row in rows]