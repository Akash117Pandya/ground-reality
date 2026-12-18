from fastapi import APIRouter

router = APIRouter()


@router.get("/system/status")
def system_status():
    return {"status": "ok", "database": "configured", "environment": "development"}


@router.get("/system/info")
def system_info():
    return {
        "application": "Ground Reality",
        "version": "0.1.0",
        "stage": "full-stack development",
        "data_environment": "Synthetic data prototype",
    }