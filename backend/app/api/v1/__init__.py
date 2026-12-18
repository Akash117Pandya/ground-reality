from fastapi import APIRouter

from app.api.v1 import system, geography, dashboard, issues, complaints, reports, sources, pipelines, settings, semantic, research

router = APIRouter()
router.include_router(system.router, tags=["system"])
router.include_router(geography.router, prefix="/geography", tags=["geography"])
router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
router.include_router(issues.router, prefix="/issues", tags=["issues"])
router.include_router(complaints.router, prefix="/complaints", tags=["complaints"])
router.include_router(reports.router, prefix="/reports", tags=["reports"])
router.include_router(sources.router, prefix="/sources", tags=["sources"])
router.include_router(pipelines.router, prefix="/pipelines", tags=["pipelines"])
router.include_router(settings.router, prefix="/settings", tags=["settings"])
router.include_router(semantic.router, prefix="/semantic", tags=["semantic"])
router.include_router(research.router, prefix="/research", tags=["research"])