from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Courier
from ..schemas import CourierCreate, CourierLogin, Token
from ..auth import verify_password, get_password_hash, create_access_token

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=Token)
async def register(courier: CourierCreate, db: Session = Depends(get_db)):
    existing = db.query(Courier).filter(Courier.email == courier.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email juz istnieje w bazie"
        )

    hashed_password = get_password_hash(courier.password)
    new_courier = Courier(
        email=courier.email,
        hashed_password=hashed_password,
        first_name=courier.first_name,
        last_name=courier.last_name,
        phone=courier.phone
    )
    db.add(new_courier)
    db.commit()
    db.refresh(new_courier)

    access_token = create_access_token(data={"sub": courier.email})
    return Token(
        access_token=access_token,
        token_type="bearer",
        courier_id=new_courier.id,
        email=new_courier.email
    )


@router.post("/login", response_model=Token)
async def login(courier: CourierLogin, db: Session = Depends(get_db)):
    db_courier = db.query(Courier).filter(Courier.email == courier.email).first()
    if not db_courier or not verify_password(courier.password, db_courier.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Nieprawidlowy email lub haslo"
        )

    access_token = create_access_token(data={"sub": courier.email})
    return Token(
        access_token=access_token,
        token_type="bearer",
        courier_id=db_courier.id,
        email=db_courier.email
    )