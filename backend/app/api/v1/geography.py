from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.entities import Constituency, Ward

router = APIRouter()


@router.get("/states")
def states():
    return [{"state": "Madhya Pradesh"}]


@router.get("/districts")
def districts():
    return [{"district": "Nandipur"}, {"district": "Maroda"}]


@router.get("/constituencies")
def constituencies(db: Session = Depends(get_db)):
    rows = db.query(Constituency).all()
    return [{"id": row.id, "name": row.name, "district": row.district, "state": row.state, "latitude": row.latitude, "longitude": row.longitude} for row in rows]


@router.get("/wards")
def wards(db: Session = Depends(get_db)):
    rows = db.query(Ward).all()
    return [{"id": row.id, "constituency_id": row.constituency_id, "name": row.name, "latitude": row.latitude, "longitude": row.longitude} for row in rows]


@router.get("/localities")
def localities():
    return []


@router.get("/boundaries")
def boundaries():
    return {"type": "FeatureCollection", "features": []}