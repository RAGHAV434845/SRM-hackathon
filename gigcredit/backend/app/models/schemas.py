"""
Pydantic schemas for GIGCREDIT API
"""

from pydantic import BaseModel, Field, field_validator
from typing import Optional, List
from datetime import datetime
from enum import Enum
import re


class UserRole(str, Enum):
    GIG_WORKER = "gig_worker"
    BANK = "bank"
    ADMIN = "admin"


class RiskLevel(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    VERY_HIGH = "VERY_HIGH"


class LoanStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    DISBURSED = "disbursed"
    COMPLETED = "completed"
    DEFAULTED = "defaulted"


class EMIStatus(str, Enum):
    PENDING = "pending"
    PAID = "paid"
    OVERDUE = "overdue"
    PARTIAL = "partial"


# ---- Auth Schemas ----

class UserRegister(BaseModel):
    email: str
    password: str = Field(min_length=8)
    full_name: str = Field(min_length=2, max_length=100)
    phone: str
    role: UserRole = UserRole.GIG_WORKER

    @field_validator('email')
    @classmethod
    def validate_email(cls, v):
        pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        if not re.match(pattern, v):
            raise ValueError('Invalid email format')
        return v

    @field_validator('phone')
    @classmethod
    def validate_phone(cls, v):
        cleaned = re.sub(r'[^\d+]', '', v)
        if len(cleaned) < 10:
            raise ValueError('Phone number must have at least 10 digits')
        return cleaned


class UserLogin(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    role: str
    full_name: str


class PhoneVerification(BaseModel):
    phone: str
    otp: str


class AadhaarVerification(BaseModel):
    aadhaar_number: str
    otp: str


# ---- Financial Profile ----

class FinancialProfile(BaseModel):
    monthly_income: float = Field(ge=0)
    monthly_expenses: float = Field(ge=0)
    savings: float = Field(ge=0)
    existing_emi: float = Field(ge=0, default=0)
    digital_payment_percentage: float = Field(ge=0, le=100, default=50)
    gig_platform: str = "other"
    gig_experience_months: int = Field(ge=0, default=12)
    credit_history: int = Field(ge=0, le=1, default=1)
    credit_history_length: int = Field(ge=0, default=2)
    dependents: int = Field(ge=0, default=0)
    age: int = Field(ge=18, le=80, default=25)
    married: int = Field(ge=0, le=1, default=0)
    education: int = Field(ge=0, le=1, default=1)
    property_area: int = Field(ge=0, le=2, default=2)
    home_ownership: int = Field(ge=0, le=3, default=0)
    loan_intent: int = Field(ge=0, le=5, default=3)
    default_on_file: int = Field(ge=0, le=1, default=0)
    loan_amount_requested: float = Field(ge=1000, default=50000)
    loan_term: int = Field(ge=12, default=360)
    interest_rate: float = Field(ge=1, le=40, default=12.0)


class ScoreResponse(BaseModel):
    eligibility_score: float
    risk_level: str
    loan_approval_probability: float
    risk_probability: float
    score_breakdown: dict
    positive_factors: list
    negative_factors: list
    recommendations: list


class SimulationRequest(BaseModel):
    base_profile: FinancialProfile
    simulated_changes: dict


# ---- Loan Schemas ----

class LoanApplication(BaseModel):
    loan_product_id: str
    amount: float = Field(ge=1000)
    term_months: int = Field(ge=1)
    purpose: str
    monthly_income: float = Field(ge=0)


class LoanProduct(BaseModel):
    id: Optional[str] = None
    name: str
    provider: str
    min_amount: float
    max_amount: float
    interest_rate: float
    min_tenure_months: int
    max_tenure_months: int
    min_eligibility_score: float
    description: str
    features: List[str] = []


class EMIPayment(BaseModel):
    loan_id: str
    amount: float = Field(ge=0)
    payment_method: str = "razorpay"


# ---- Bank Schemas ----

class BankProfile(BaseModel):
    bank_name: str
    bank_code: str
    contact_email: str
    risk_threshold: float = Field(ge=0, le=100, default=50)


class RiskAnalysisRequest(BaseModel):
    user_id: str


# ---- Admin Schemas ----

class UserManagement(BaseModel):
    user_id: str
    action: str  # activate, deactivate, flag
    reason: Optional[str] = None
