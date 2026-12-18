from fastapi import APIRouter

router = APIRouter()


@router.get("/overview")
def overview():
    return {"title": "Ground Reality", "data_environment": "synthetic"}


@router.get("/kpis")
def kpis():
    return {"total_reports": 0, "unique_issue_clusters": 0, "critical_issues": 0}


@router.get("/activity")
def activity():
    return []