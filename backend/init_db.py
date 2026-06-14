from app.database import SessionLocal, engine, Base
from app.models import Courier, Package
from app.auth import get_password_hash


def init():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    if db.query(Courier).first():
        print("Baza juz zainicjalizowana")
        db.close()
        return

    courier = Courier(
        email="kurier@test.com",
        hashed_password=get_password_hash("haslo123"),
        first_name="Jan",
        last_name="Kowalski",
        phone="123456789"
    )
    db.add(courier)
    db.flush()

    packages = [
        Package(
            tracking_number="PAC001",
            recipient_name="Anna Nowak",
            recipient_address="ul. Kwiatowa 1, Warszawa",
            recipient_phone="111222333",
            weight="2 kg",
            courier_id=courier.id
        ),
        Package(
            tracking_number="PAC002",
            recipient_name="Piotr Wisniewski",
            recipient_address="ul. Sloneczna 5, Krakow",
            recipient_phone="222333444",
            weight="5 kg",
            status="in_delivery",
            courier_id=courier.id
        ),
        Package(
            tracking_number="PAC003",
            recipient_name="Maria Kowalczyk",
            recipient_address="ul. Lesna 10, Gdansk",
            recipient_phone="333444555",
            weight="1 kg",
            status="delivered",
            courier_id=courier.id
        ),
    ]

    for pkg in packages:
        db.add(pkg)

    db.commit()
    db.close()
    print("Baza zainicjalizowana!")
    print("Login: kurier@test.com")
    print("Haslo: haslo123")


if __name__ == "__main__":
    init()