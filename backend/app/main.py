from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import (
    admin,
    ai,
    auth,
    buddy,
    carbon,
    chat,
    dashboard,
    emergency,
    expenses,
    itinerary,
    packing,
    places,
    routes_api,
    trips,
    weather,
)
from app.core.database import init_db, get_db
from app.seed_data import seed_demo_user


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    async for db in get_db():
        await seed_demo_user(db)
        break
    yield


app = FastAPI(
    title="AI Travel Planner API",
    description="Backend API for the AI Travel Planner application",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(trips.router)
app.include_router(itinerary.router)
app.include_router(expenses.router)
app.include_router(places.router)
app.include_router(routes_api.router)
app.include_router(weather.router)
app.include_router(chat.router)
app.include_router(buddy.router)
app.include_router(packing.router)
app.include_router(carbon.router)
app.include_router(emergency.router)
app.include_router(dashboard.router)
app.include_router(admin.router)
app.include_router(ai.router)


@app.get("/")
async def root():
    return {
        "name": "AI Travel Planner API",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy"}
