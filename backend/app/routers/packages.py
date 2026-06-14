from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from ..database import get_db
from ..models import Package, Courier
from ..schemas import PackageCreate, PackageResponse, PackageStatusUpdate, SyncUpdate
from ..auth import get_current_courier

router = APIRouter(prefix="/api/packages", tags=["packages"])


@router.get("/", response_model=List[PackageResponse])
async def get_packages(
    status: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_courier: Courier = Depends(get_current_courier)
):
    query = db.query(Package).filter(Package.courier_id == current_courier.id)

    if status:
        query = query.filter(Package.status == status)

    if search:
        query = query.filter(
            (Package.tracking_number.contains(search)) |
            (Package.recipient_name.contains(search)) |
            (Package.recipient_address.contains(search))
        )

    packages = query.order_by(Package.updated_at.desc()).all()
    return packages


@router.get("/{package_id}", response_model=PackageResponse)
async def get_package(
    package_id: int,
    db: Session = Depends(get_db),
    current_courier: Courier = Depends(get_current_courier)
):
    package = db.query(Package).filter(
        Package.id == package_id,
        Package.courier_id == current_courier.id
    ).first()

    if not package:
        raise HTTPException(status_code=404, detail="Paczka nie znaleziona")
    return package


@router.post("/", response_model=PackageResponse)
async def create_package(
    package: PackageCreate,
    db: Session = Depends(get_db),
    current_courier: Courier = Depends(get_current_courier)
):
    new_package = Package(
        tracking_number=package.tracking_number,
        recipient_name=package.recipient_name,
        recipient_address=package.recipient_address,
        recipient_phone=package.recipient_phone,
        latitude=package.latitude,
        longitude=package.longitude,
        weight=package.weight,
        courier_id=current_courier.id
    )
    db.add(new_package)
    db.commit()
    db.refresh(new_package)
    return new_package


@router.put("/{package_id}/status", response_model=PackageResponse)
async def update_status(
    package_id: int,
    status_update: PackageStatusUpdate,
    db: Session = Depends(get_db),
    current_courier: Courier = Depends(get_current_courier)
):
    package = db.query(Package).filter(
        Package.id == package_id,
        Package.courier_id == current_courier.id
    ).first()

    if not package:
        raise HTTPException(status_code=404, detail="Paczka nie znaleziona")

    package.status = status_update.status
    if status_update.status == "delivered":
        package.delivered_at = datetime.utcnow()

    package.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(package)
    return package


@router.post("/sync")
async def sync_packages(
    updates: List[SyncUpdate],
    db: Session = Depends(get_db),
    current_courier: Courier = Depends(get_current_courier)
):
    synced = []
    for update in updates:
        package = db.query(Package).filter(
            Package.id == update.package_id,
            Package.courier_id == current_courier.id
        ).first()

        if package:
            package.status = update.status
            package.updated_at = datetime.utcnow()
            if update.status == "delivered":
                package.delivered_at = datetime.utcnow()
            synced.append(update.package_id)

    db.commit()
    return {"message": "Synchronizacja zakonczona", "synced": synced}


@router.delete("/{package_id}")
async def delete_package(
    package_id: int,
    db: Session = Depends(get_db),
    current_courier: Courier = Depends(get_current_courier)
):
    package = db.query(Package).filter(
        Package.id == package_id,
        Package.courier_id == current_courier.id
    ).first()

    if not package:
        raise HTTPException(status_code=404, detail="Paczka nie znaleziona")

    db.delete(package)
    db.commit()
    return {"message": "Paczka usunieta"}