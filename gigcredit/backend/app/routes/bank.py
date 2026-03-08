"""
Bank Dashboard Routes
"""

from fastapi import APIRouter, Depends, HTTPException
from app.utils.jwt_handler import verify_token, require_role
from app.services.firebase_service import (
    get_loan_applications, get_all_users, get_financial_profile,
    get_credit_history, get_trust_score, get_risk_flags,
    update_loan_application, create_risk_flag, create_notification,
    get_loans, create_loan
)
from app.utils.helpers import calculate_trust_score, calculate_financial_stress, generate_emi_schedule

router = APIRouter(prefix="/api/bank", tags=["Bank"])


@router.get("/dashboard")
async def bank_dashboard(token_data: dict = Depends(require_role(["bank", "admin"]))):
    applications = get_loan_applications()
    pending = [a for a in applications if a.get('status') == 'pending']
    approved = [a for a in applications if a.get('status') == 'approved']
    rejected = [a for a in applications if a.get('status') == 'rejected']
    risk_flags = get_risk_flags()

    total_amount = sum(a.get('amount', 0) for a in approved)

    return {
        'summary': {
            'total_applications': len(applications),
            'pending_review': len(pending),
            'approved': len(approved),
            'rejected': len(rejected),
            'total_amount_approved': total_amount,
            'active_risk_flags': len(risk_flags)
        },
        'pending_applications': pending[:20],
        'recent_risk_flags': risk_flags[:10]
    }


@router.get("/applications")
async def bank_loan_applications(
    status: str = None,
    token_data: dict = Depends(require_role(["bank", "admin"]))
):
    apps = get_loan_applications(status=status)

    # Enrich with user data
    enriched = []
    for app in apps:
        user_id = app.get('user_id')
        credit = get_credit_history(user_id)
        trust = get_trust_score(user_id)
        profile = get_financial_profile(user_id)

        app['credit_info'] = credit or {}
        app['trust_score'] = trust.get('trust_score', 0) if trust else 0
        app['trust_grade'] = trust.get('grade', 'N/A') if trust else 'N/A'
        app['monthly_income'] = profile.get('monthly_income', 0) if profile else 0
        app['credit_score'] = credit.get('eligibility_score', 'N/A') if credit else 'N/A'
        app['risk_level'] = credit.get('risk_level', 'N/A') if credit else 'N/A'
        app['platform'] = profile.get('gig_platform', 'N/A') if profile else 'N/A'
        enriched.append(app)

    return {"applications": enriched}


@router.post("/review-application")
async def review_application(
    data: dict,
    token_data: dict = Depends(require_role(["bank", "admin"]))
):
    app_id = data.get('application_id')
    decision = data.get('decision')  # approve or reject
    reason = data.get('reason', '')

    if decision not in ('approve', 'reject'):
        raise HTTPException(status_code=400, detail="Decision must be 'approve' or 'reject'")

    status = 'approved' if decision == 'approve' else 'rejected'
    update_loan_application(app_id, {
        'status': status,
        'review_reason': reason,
        'reviewed_by': token_data['user_id'],
        'auto_decision': False
    })

    # Get application to find user and create loan if approved
    apps = get_loan_applications()
    app = next((a for a in apps if a.get('id') == app_id), None)

    if app and decision == 'approve':
        emi_schedule = generate_emi_schedule(
            app.get('amount', 0),
            12.0,
            app.get('term_months', 12)
        )
        create_loan({
            'user_id': app['user_id'],
            'loan_id': app.get('loan_id', ''),
            'amount': app.get('amount', 0),
            'term_months': app.get('term_months', 12),
            'interest_rate': 12.0,
            'emi_amount': emi_schedule[0]['emi_amount'] if emi_schedule else 0,
            'status': 'approved',
            'emi_schedule': emi_schedule,
            'emis_paid': 0,
            'total_emis': app.get('term_months', 12),
            'purpose': app.get('purpose', '')
        })

    if app:
        msg = f"Your loan application has been {'approved' if decision == 'approve' else 'rejected'}. {reason}"
        create_notification(app['user_id'], msg, "success" if decision == "approve" else "warning")

    return {"message": f"Application {status}", "status": status}


@router.get("/risk-analysis/{user_id}")
async def borrower_risk_analysis(
    user_id: str,
    token_data: dict = Depends(require_role(["bank", "admin"]))
):
    profile = get_financial_profile(user_id)
    if not profile:
        raise HTTPException(status_code=404, detail="User profile not found")

    credit = get_credit_history(user_id)
    loans = get_loans(user_id)
    trust = get_trust_score(user_id)
    risk_flags = get_risk_flags(user_id)
    stress = calculate_financial_stress(profile)

    # Cross-bank default detection simulation
    default_check = {
        'has_defaults': profile.get('default_on_file', 0) == 1,
        'active_loans_elsewhere': max(0, len(loans) - 1),
        'total_emi_burden': profile.get('existing_emi', 0)
    }

    return {
        'user_id': user_id,
        'financial_profile': profile,
        'credit_history': credit,
        'trust_score': trust,
        'stress_meter': stress,
        'risk_flags': risk_flags,
        'loan_history': loans,
        'default_check': default_check,
        'income_stability': {
            'monthly_income': profile.get('monthly_income', 0),
            'gig_experience_months': profile.get('gig_experience_months', 0),
            'income_to_emi_ratio': (
                profile.get('monthly_income', 0) / (profile.get('existing_emi', 1) or 1)
            )
        }
    }


@router.post("/flag-risk")
async def flag_risk(
    data: dict,
    token_data: dict = Depends(require_role(["bank", "admin"]))
):
    user_id = data.get('user_id')
    flag_type = data.get('flag_type', 'general')
    description = data.get('description', '')

    flag_id = create_risk_flag({
        'user_id': user_id,
        'flag_type': flag_type,
        'description': description,
        'flagged_by': token_data['user_id'],
        'status': 'active'
    })

    create_notification(user_id, f"A risk flag has been raised on your account: {flag_type}", "warning")

    return {"flag_id": flag_id, "message": "Risk flag created"}
