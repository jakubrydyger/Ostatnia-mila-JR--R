from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class CourierCreate(BaseModel):
    email: str
    password: str
    first_name: str
    last_name: str
    phone: Optional[str] = None


class CourierLogin(BaseModel):
    email: str
    password: str


class CourierResponse(BaseModel):
    id: int
    email: str
    first_name: str
    last_name: str
    phone: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class PackageCreate(BaseModel):
    tracking_number: str
    recipient_name: str
    recipient_address: str
    recipient_phone: Optional[str] = None
    latitude: Optional[str] = None
    longitude: Optional[str] = None
    weight: Optional[str] = None


class PackageStatusUpdate(BaseModel):
    status: str


class SyncUpdate(BaseModel):
    package_id: int
    status: str


class PackageResponse(BaseModel):
    id: int
    tracking_number: str
    recipient_name: str
    recipient_address: str
    recipient_phone: Optional[str]
    latitude: Optional[str]
    longitude: Optional[str]
    weight: Optional[str]
    status: str
    courier_id: Optional[int]
    created_at: datetime
    updated_at: Optional[datetime]
    delivered_at: Optional[datetime]

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str
    courier_id: int
    email: str