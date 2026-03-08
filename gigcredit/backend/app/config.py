"""
GIGCREDIT Backend Configuration
"""

import os
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))


class Settings:
    PROJECT_NAME: str = "GIGCREDIT API"
    VERSION: str = "1.0.0"
    DESCRIPTION: str = "Smart Loan Eligibility & Risk Platform for Gig Workers"

    # Firebase
    FIREBASE_CREDENTIALS_PATH: str = os.getenv(
        "FIREBASE_CREDENTIALS_PATH",
        os.path.join(os.path.dirname(__file__), "..", "..",
                     "micro-loan-d3847-firebase-adminsdk-fbsvc-060dff9f51.json")
    )

    # JWT
    JWT_SECRET_KEY: str = os.getenv("JWT_SECRET_KEY", "gigcredit-dev-secret-key")
    JWT_ALGORITHM: str = os.getenv("JWT_ALGORITHM", "HS256")
    JWT_EXPIRATION_MINUTES: int = int(os.getenv("JWT_EXPIRATION_MINUTES", "1440"))

    # Razorpay
    RAZORPAY_KEY_ID: str = os.getenv("RAZORPAY_KEY_ID", "")
    RAZORPAY_KEY_SECRET: str = os.getenv("RAZORPAY_KEY_SECRET", "")

    # CORS
    CORS_ORIGINS: list = os.getenv(
        "CORS_ORIGINS", "http://localhost:5173,http://localhost:3000"
    ).split(",")

    # ML Models
    MODEL_DIR: str = os.path.join(os.path.dirname(__file__), "ml_models", "saved")


settings = Settings()
