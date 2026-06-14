from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models import Courier
from ..schemas import CourierResponse
from ..auth import get_current_courier

router = APIRouter(prefix="/api/couriers", tags=["couriers"])


@router.get("/me", response_model=CourierResponse)
async def get_my_info(current_courier: Courier = Depends(get_current_courier)):
    return current_courier


@router.get("/", response_model=List[CourierResponse])
async def get_all_couriers(
    db: Session = Depends(get_db),
    current_courier: Courier = Depends(get_current_courier)
):
    couriers = db.query(Courier).all()
    return couriers