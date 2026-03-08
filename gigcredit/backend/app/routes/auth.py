"""
Authentication Routes
"""

from fastapi import APIRouter, HTTPException, Depends
from app.models.schemas import UserRegister, UserLogin, TokenResponse, UserRole
from app.services.firebase_service import (
    create_user, get_user_by_email, get_user_by_id, update_user
)
from app.utils.jwt_handler import create_access_token, verify_token
from app.utils.helpers import hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse)
async def register(user: UserRegister):
    existing = get_user_by_email(user.email)
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    user_data = {
        "email": user.email,
        "password_hash": hash_password(user.password),
        "full_name": user.full_name,
        "phone": user.phone,
        "role": user.role.value,
        "is_verified": False,
        "phone_verified": False,
        "aadhaar_verified": False
    }

    user_id = create_user(user_data)

    token = create_access_token({
        "sub": user_id,
        "email": user.email,
        "role": user.role.value
    })

    return TokenResponse(
        access_token=token,
        user_id=user_id,
        role=user.role.value,
        full_name=user.full_name
    )


@router.post("/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = get_user_by_email(credentials.email)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not verify_password(credentials.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not user.get("is_active", True):
        raise HTTPException(status_code=403, detail="Account is deactivated")

    token = create_access_token({
        "sub": user["id"],
        "email": user["email"],
        "role": user["role"]
    })

    return TokenResponse(
        access_token=token,
        user_id=user["id"],
        role=user["role"],
        full_name=user.get("full_name", "")
    )


@router.get("/me")
async def get_current_user(token_data: dict = Depends(verify_token)):
    user = get_user_by_id(token_data["user_id"])
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.pop("password_hash", None)

    # Merge financial profile data if available
    from app.services.firebase_service import get_financial_profile
    profile = get_financial_profile(token_data["user_id"])
    if profile:
        user['gig_platform'] = profile.get('gig_platform', '')
        user['monthly_income'] = profile.get('monthly_income', 0)

    return user


@router.put("/profile")
async def update_profile(
    updates: dict,
    token_data: dict = Depends(verify_token)
):
    allowed_fields = {"full_name", "phone", "gig_platform", "city", "avatar_url"}
    safe_updates = {k: v for k, v in updates.items() if k in allowed_fields}
    if not safe_updates:
        raise HTTPException(status_code=400, detail="No valid fields to update")
    update_user(token_data["user_id"], safe_updates)
    return {"message": "Profile updated successfully"}


@router.post("/verify-phone")
async def verify_phone(data: dict, token_data: dict = Depends(verify_token)):
    # In production, integrate with an SMS OTP service
    otp = data.get("otp", "")
    if otp == "123456":  # Demo OTP
        update_user(token_data["user_id"], {"phone_verified": True})
        return {"message": "Phone verified successfully", "verified": True}
    raise HTTPException(status_code=400, detail="Invalid OTP")


@router.post("/verify-aadhaar")
async def verify_aadhaar(data: dict, token_data: dict = Depends(verify_token)):
    # In production, integrate with Aadhaar verification API
    aadhaar = data.get("aadhaar_number", "")
    if len(aadhaar) == 12 and aadhaar.isdigit():
        update_user(token_data["user_id"], {"aadhaar_verified": True})
        return {"message": "Aadhaar verified successfully", "verified": True}
    raise HTTPException(status_code=400, detail="Invalid Aadhaar number")
