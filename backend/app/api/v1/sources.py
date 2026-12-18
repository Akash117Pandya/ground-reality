from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.entities import DataSource

router = APIRouter()


@router.get("")
def list_sources(db: Session = Depends(get_db)):
    rows = db.query(DataSource).all()
    return [{"id": row.id, "name": row.name, "category": row.category, "source_type": row.source_type, "record_count": row.record_count, "health_status": row.health_status} for row in rows]