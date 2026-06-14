from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routers import auth, couriers, packages

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Last Mile Delivery API",
    description="System zarzadzania dostawami dla kurierow",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(couriers.router)
app.include_router(packages.router)


@app.get("/")
async def root():
    return {"message": "Last Mile Delivery API dziala!"}