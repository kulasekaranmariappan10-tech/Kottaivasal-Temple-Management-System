from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine, Base

# Models
from app.models.temple import Temple
from app.models.donation import Donation
from app.models.festival import Festival
from app.models.volunteer import Volunteer
from app.models.expense import Expense
from app.models.admin import Admin

# Routes
from app.routes.donations import router as donation_router
from app.routes.festivals import router as festival_router
from app.routes.volunteers import router as volunteer_router
from app.routes.expenses import router as expense_router
from app.routes.auth import router as auth_router
from app.routes.staff import router as staff_router
from app.routes.ai_assistant import router as ai_router


# CREATE DATABASE TABLES
Base.metadata.create_all(bind=engine)


# FASTAPI APPLICATION
app = FastAPI(
    title="Kottaivasal Karuppasamy Temple",
    version="3.0.0",
    description="Complete Temple Management System with AI Assistant"
)


# CORS CONFIGURATION
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# REGISTER API ROUTES
app.include_router(donation_router)
app.include_router(festival_router)
app.include_router(volunteer_router)
app.include_router(expense_router)
app.include_router(auth_router)
app.include_router(staff_router)
app.include_router(ai_router)


# HOME ROUTE
@app.get("/")
def home():
    return {
        "message": "Kottaivasal Temple API",
        "database": "Connected",
        "authentication": "Enabled",
        "staff_management": "Enabled",
        "ai_assistant": "Enabled",
        "status": "Running"
    }