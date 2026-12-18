from fastapi import APIRouter

router = APIRouter()


@router.get("")
def get_settings():
    return {"application_name": "Ground Reality", "data_environment": "synthetic"}


@router.patch("")
def update_settings(payload: dict):
    return {"updated": True, "received": payload}