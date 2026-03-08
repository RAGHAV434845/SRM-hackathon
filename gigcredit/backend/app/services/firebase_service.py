"""
Firebase Service - Firestore database operations
"""

import firebase_admin
from firebase_admin import credentials, firestore
from app.config import settings
from datetime import datetime, timezone
import os

_app = None
_db = None


def get_db():
    global _app, _db
    if _db is None:
        cred_path = settings.FIREBASE_CREDENTIALS_PATH
        if not os.path.isabs(cred_path):
            cred_path = os.path.join(os.path.dirname(__file__), '..', '..', cred_path)
        cred_path = os.path.normpath(cred_path)

        if not firebase_admin._apps:
            cred = credentials.Certificate(cred_path)
            _app = firebase_admin.initialize_app(cred)
        _db = firestore.client()
    return _db


# ---- User Operations ----

def create_user(user_data: dict) -> str:
    db = get_db()
    user_data['created_at'] = datetime.now(timezone.utc).isoformat()
    user_data['updated_at'] = datetime.now(timezone.utc).isoformat()
    user_data['is_active'] = True
    doc_ref = db.collection('users').document()
    doc_ref.set(user_data)
    return doc_ref.id


def get_user_by_email(email: str) -> dict | None:
    db = get_db()
    users = db.collection('users').where('email', '==', email).limit(1).stream()
    for user in users:
        data = user.to_dict()
        data['id'] = user.id
        return data
    return None


def get_user_by_id(user_id: str) -> dict | None:
    db = get_db()
    doc = db.collection('users').document(user_id).get()
    if doc.exists:
        data = doc.to_dict()
        data['id'] = doc.id
        return data
    return None


def update_user(user_id: str, data: dict):
    db = get_db()
    data['updated_at'] = datetime.now(timezone.utc).isoformat()
    db.collection('users').document(user_id).update(data)


def get_all_users(role: str = None) -> list:
    db = get_db()
    query = db.collection('users')
    if role:
        query = query.where('role', '==', role)
    return [{'id': d.id, **d.to_dict()} for d in query.stream()]


# ---- Financial Profile Operations ----

def save_financial_profile(user_id: str, profile: dict):
    db = get_db()
    profile['user_id'] = user_id
    profile['updated_at'] = datetime.now(timezone.utc).isoformat()
    db.collection('financialProfiles').document(user_id).set(profile, merge=True)


def get_financial_profile(user_id: str) -> dict | None:
    db = get_db()
    doc = db.collection('financialProfiles').document(user_id).get()
    if doc.exists:
        return doc.to_dict()
    return None


# ---- Loan Operations ----

def create_loan_application(data: dict) -> str:
    db = get_db()
    data['created_at'] = datetime.now(timezone.utc).isoformat()
    data['updated_at'] = datetime.now(timezone.utc).isoformat()
    data['status'] = 'pending'
    doc_ref = db.collection('loanApplications').document()
    doc_ref.set(data)
    return doc_ref.id


def get_loan_applications(user_id: str = None, status: str = None) -> list:
    db = get_db()
    query = db.collection('loanApplications')
    if user_id:
        query = query.where('user_id', '==', user_id)
    if status:
        query = query.where('status', '==', status)
    return [{'id': d.id, **d.to_dict()} for d in query.stream()]


def update_loan_application(app_id: str, data: dict):
    db = get_db()
    data['updated_at'] = datetime.now(timezone.utc).isoformat()
    db.collection('loanApplications').document(app_id).update(data)


def create_loan(data: dict) -> str:
    db = get_db()
    data['created_at'] = datetime.now(timezone.utc).isoformat()
    doc_ref = db.collection('loans').document()
    doc_ref.set(data)
    return doc_ref.id


def get_loans(user_id: str = None) -> list:
    db = get_db()
    query = db.collection('loans')
    if user_id:
        query = query.where('user_id', '==', user_id)
    return [{'id': d.id, **d.to_dict()} for d in query.stream()]


def get_loan_by_id(loan_id: str) -> dict | None:
    db = get_db()
    doc = db.collection('loans').document(loan_id).get()
    if doc.exists:
        data = doc.to_dict()
        data['id'] = doc.id
        return data
    return None


def update_loan(loan_id: str, data: dict):
    db = get_db()
    data['updated_at'] = datetime.now(timezone.utc).isoformat()
    db.collection('loans').document(loan_id).update(data)


# ---- EMI Payment Operations ----

def create_emi_payment(data: dict) -> str:
    db = get_db()
    data['created_at'] = datetime.now(timezone.utc).isoformat()
    doc_ref = db.collection('emiPayments').document()
    doc_ref.set(data)
    return doc_ref.id


def get_emi_payments(loan_id: str = None, user_id: str = None) -> list:
    db = get_db()
    query = db.collection('emiPayments')
    if loan_id:
        query = query.where('loan_id', '==', loan_id)
    if user_id:
        query = query.where('user_id', '==', user_id)
    return [{'id': d.id, **d.to_dict()} for d in query.stream()]


# ---- Credit History ----

def save_credit_history(user_id: str, data: dict):
    db = get_db()
    data['user_id'] = user_id
    data['updated_at'] = datetime.now(timezone.utc).isoformat()
    db.collection('creditHistory').document(user_id).set(data, merge=True)


def get_credit_history(user_id: str) -> dict | None:
    db = get_db()
    doc = db.collection('creditHistory').document(user_id).get()
    return doc.to_dict() if doc.exists else None


# ---- Risk Flags ----

def create_risk_flag(data: dict) -> str:
    db = get_db()
    data['created_at'] = datetime.now(timezone.utc).isoformat()
    doc_ref = db.collection('riskFlags').document()
    doc_ref.set(data)
    return doc_ref.id


def get_risk_flags(user_id: str = None) -> list:
    db = get_db()
    query = db.collection('riskFlags')
    if user_id:
        query = query.where('user_id', '==', user_id)
    return [{'id': d.id, **d.to_dict()} for d in query.stream()]


# ---- Loan Products ----

def get_loan_products() -> list:
    db = get_db()
    return [{'id': d.id, **d.to_dict()} for d in db.collection('loanProducts').stream()]


def create_loan_product(data: dict) -> str:
    db = get_db()
    doc_ref = db.collection('loanProducts').document()
    doc_ref.set(data)
    return doc_ref.id


# ---- Trust Scores ----

def save_trust_score(user_id: str, data: dict):
    db = get_db()
    data['user_id'] = user_id
    data['updated_at'] = datetime.now(timezone.utc).isoformat()
    db.collection('trustScores').document(user_id).set(data, merge=True)


def get_trust_score(user_id: str) -> dict | None:
    db = get_db()
    doc = db.collection('trustScores').document(user_id).get()
    return doc.to_dict() if doc.exists else None


# ---- Notifications ----

def create_notification(user_id: str, message: str, ntype: str = "info"):
    db = get_db()
    db.collection('notifications').add({
        'user_id': user_id,
        'message': message,
        'type': ntype,
        'read': False,
        'created_at': datetime.now(timezone.utc).isoformat()
    })


def get_notifications(user_id: str) -> list:
    db = get_db()
    query = db.collection('notifications').where('user_id', '==', user_id).order_by(
        'created_at', direction=firestore.Query.DESCENDING
    ).limit(50)
    return [{'id': d.id, **d.to_dict()} for d in query.stream()]


# ---- Bank Operations ----

def get_all_banks() -> list:
    db = get_db()
    return [{'id': d.id, **d.to_dict()} for d in db.collection('banks').stream()]


def create_bank(data: dict) -> str:
    db = get_db()
    data['created_at'] = datetime.now(timezone.utc).isoformat()
    doc_ref = db.collection('banks').document()
    doc_ref.set(data)
    return doc_ref.id


# ---- Platform Analytics ----

def get_platform_stats() -> dict:
    db = get_db()
    users = list(db.collection('users').stream())
    loans = list(db.collection('loanApplications').stream())
    payments = list(db.collection('emiPayments').stream())

    total_users = len(users)
    total_loans = len(loans)
    approved = sum(1 for l in loans if l.to_dict().get('status') == 'approved')
    rejected = sum(1 for l in loans if l.to_dict().get('status') == 'rejected')
    total_disbursed = sum(
        l.to_dict().get('amount', 0) for l in loans
        if l.to_dict().get('status') in ('approved', 'disbursed', 'completed')
    )

    return {
        'total_users': total_users,
        'total_loan_applications': total_loans,
        'approved_loans': approved,
        'rejected_loans': rejected,
        'approval_rate': round(approved / total_loans * 100, 1) if total_loans > 0 else 0,
        'total_disbursed': total_disbursed,
        'total_payments': len(payments)
    }


def seed_loan_products():
    """Seed default loan products if none exist"""
    db = get_db()
    existing = list(db.collection('loanProducts').limit(1).stream())
    if existing:
        return

    products = [
        {
            "name": "GigStarter Micro Loan",
            "provider": "GIGCREDIT Finance",
            "min_amount": 5000,
            "max_amount": 50000,
            "interest_rate": 14.5,
            "min_tenure_months": 3,
            "max_tenure_months": 12,
            "min_eligibility_score": 30,
            "description": "Quick micro-loans for gig workers starting out",
            "features": ["Instant approval", "No collateral", "Flexible repayment"]
        },
        {
            "name": "GigGrowth Personal Loan",
            "provider": "GIGCREDIT Finance",
            "min_amount": 25000,
            "max_amount": 200000,
            "interest_rate": 12.0,
            "min_tenure_months": 6,
            "max_tenure_months": 36,
            "min_eligibility_score": 50,
            "description": "Growth loans for established gig workers",
            "features": ["Competitive rates", "No hidden charges", "Online management"]
        },
        {
            "name": "GigPrime Premium Loan",
            "provider": "GIGCREDIT Finance",
            "min_amount": 100000,
            "max_amount": 500000,
            "interest_rate": 10.5,
            "min_tenure_months": 12,
            "max_tenure_months": 60,
            "min_eligibility_score": 70,
            "description": "Premium loans for top-rated gig workers",
            "features": ["Lowest rates", "Priority processing", "Dedicated support", "Reward points"]
        },
        {
            "name": "Emergency Cash Advance",
            "provider": "QuickFund Partners",
            "min_amount": 2000,
            "max_amount": 25000,
            "interest_rate": 18.0,
            "min_tenure_months": 1,
            "max_tenure_months": 6,
            "min_eligibility_score": 20,
            "description": "Emergency funds when you need them most",
            "features": ["Same-day disbursement", "Minimal documentation", "Auto-debit EMI"]
        },
        {
            "name": "Vehicle Finance for Gig Workers",
            "provider": "DriveEasy Finance",
            "min_amount": 50000,
            "max_amount": 800000,
            "interest_rate": 11.0,
            "min_tenure_months": 12,
            "max_tenure_months": 48,
            "min_eligibility_score": 55,
            "description": "Get your delivery vehicle financed at great rates",
            "features": ["Vehicle as collateral", "Low EMIs", "Insurance bundled"]
        }
    ]

    for product in products:
        db.collection('loanProducts').add(product)
