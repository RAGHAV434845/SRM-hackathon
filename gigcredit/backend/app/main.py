"""
GIGCREDIT - Smart Loan Eligibility & Risk Platform for Gig Workers
Main FastAPI Application
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.config import settings
from app.routes import auth, scoring, loans, payments, bank, admin


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: seed loan products
    try:
        from app.services.firebase_service import seed_loan_products
        seed_loan_products()
        print("✅ Loan products seeded")
    except Exception as e:
        print(f"⚠️  Could not seed loan products: {e}")

    # Load ML models
    try:
        from app.ml_models.predictor import get_loan_model, get_credit_model
        get_loan_model()
        get_credit_model()
        print("✅ ML models loaded")
    except Exception as e:
        print(f"⚠️  ML models not loaded (run train_model.py): {e}")

    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description=settings.DESCRIPTION,
    lifespan=lifespan
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(auth.router)
app.include_router(scoring.router)
app.include_router(loans.router)
app.include_router(payments.router)
app.include_router(bank.router)
app.include_router(admin.router)


@app.get("/")
async def root():
    return {
        "name": "GIGCREDIT API",
        "version": settings.VERSION,
        "description": settings.DESCRIPTION,
        "status": "running",
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy"}
