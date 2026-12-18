from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()


class SemanticQuery(BaseModel):
    intent: str
    constituency_id: str | None = None
    metric: str | None = None
    limit: int = 5


@router.post("/query")
def query(payload: SemanticQuery):
    return {"intent": payload.intent, "results": [], "explanation": "Structured query accepted. Backend calculation pending."}