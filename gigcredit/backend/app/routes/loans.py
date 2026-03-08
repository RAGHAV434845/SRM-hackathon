"""
Loan Management Routes
"""

from fastapi import APIRouter, Depends, HTTPException
from app.models.schemas import LoanApplication, LoanStatus
from app.utils.jwt_handler import verify_token, require_role
from app.services.firebase_service import (
    create_loan_application, get_loan_applications, update_loan_application,
    create_loan, get_loans, get_loan_by_id, update_loan,
    get_loan_products, get_financial_profile, get_credit_history,
    create_notification, create_risk_flag
)
from app.utils.helpers import generate_loan_id, generate_emi_schedule

router = APIRouter(prefix="/api/loans", tags=["Loans"])


@router.get("/products")
async def list_loan_products():
    products = get_loan_products()
    return {"products": products}


@router.post("/apply")
async def apply_for_loan(
    application: LoanApplication,
    token_data: dict = Depends(verify_token)
):
    user_id = token_data["user_id"]

    # Check credit history / eligibility
    credit = get_credit_history(user_id)
    eligibility_score = credit.get('eligibility_score', 0) if credit else 0

    app_data = {
        'user_id': user_id,
        'loan_product_id': application.loan_product_id,
        'amount': application.amount,
        'term_months': application.term_months,
        'purpose': application.purpose,
        'monthly_income': application.monthly_income,
        'eligibility_score': eligibility_score,
        'loan_id': generate_loan_id(),
        'status': 'pending'
    }

    # Auto-decision based on eligibility
    if eligibility_score >= 60:
        app_data['status'] = 'approved'
        app_data['auto_decision'] = True
        app_data['decision_reason'] = 'High eligibility score - auto-approved'

        # Create the loan
        emi_schedule = generate_emi_schedule(
            application.amount,
            12.0,  # Default rate
            application.term_months
        )

        loan_data = {
            'user_id': user_id,
            'loan_id': app_data['loan_id'],
            'amount': application.amount,
            'term_months': application.term_months,
            'interest_rate': 12.0,
            'emi_amount': emi_schedule[0]['emi_amount'] if emi_schedule else 0,
            'status': 'approved',
            'emi_schedule': emi_schedule,
            'emis_paid': 0,
            'total_emis': application.term_months,
            'purpose': application.purpose
        }
        create_loan(loan_data)
        create_notification(user_id, f"Your loan {app_data['loan_id']} has been approved!", "success")

    elif eligibility_score < 30:
        app_data['status'] = 'rejected'
        app_data['auto_decision'] = True
        app_data['decision_reason'] = 'Eligibility score below minimum threshold'
        create_notification(user_id, f"Your loan application was not approved. Score: {eligibility_score}", "warning")
    else:
        app_data['auto_decision'] = False
        app_data['decision_reason'] = 'Under manual review'
        create_notification(user_id, f"Your loan application {app_data['loan_id']} is under review.", "info")

    app_id = create_loan_application(app_data)

    return {
        'application_id': app_id,
        'loan_id': app_data['loan_id'],
        'status': app_data['status'],
        'decision_reason': app_data['decision_reason'],
        'eligibility_score': eligibility_score
    }


@router.get("/applications")
async def get_my_applications(token_data: dict = Depends(verify_token)):
    user_id = token_data["user_id"]
    apps = get_loan_applications(user_id=user_id)
    return {"applications": apps}


@router.get("/my-loans")
async def get_my_loans(token_data: dict = Depends(verify_token)):
    user_id = token_data["user_id"]
    loans = get_loans(user_id=user_id)
    return {"loans": loans}


@router.get("/history")
async def loan_history(token_data: dict = Depends(verify_token)):
    user_id = token_data["user_id"]
    loans = get_loans(user_id=user_id)
    applications = get_loan_applications(user_id=user_id)
    return {
        "loans": loans,
        "applications": applications,
        "summary": {
            "total_applications": len(applications),
            "approved": sum(1 for a in applications if a.get('status') == 'approved'),
            "rejected": sum(1 for a in applications if a.get('status') == 'rejected'),
            "pending": sum(1 for a in applications if a.get('status') == 'pending'),
            "active_loans": sum(1 for l in loans if l.get('status') in ('approved', 'disbursed')),
            "completed_loans": sum(1 for l in loans if l.get('status') == 'completed')
        }
    }


@router.get("/{loan_id}")
async def get_loan_details(loan_id: str, token_data: dict = Depends(verify_token)):
    loan = get_loan_by_id(loan_id)
    if not loan:
        raise HTTPException(status_code=404, detail="Loan not found")
    if loan.get('user_id') != token_data["user_id"] and token_data["role"] not in ("bank", "admin"):
        raise HTTPException(status_code=403, detail="Access denied")
    return loan
