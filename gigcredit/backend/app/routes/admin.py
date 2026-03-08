"""
Admin Dashboard Routes
"""

from fastapi import APIRouter, Depends, HTTPException
from app.utils.jwt_handler import require_role
from app.services.firebase_service import (
    get_all_users, get_user_by_id, update_user,
    get_all_banks, create_bank,
    get_risk_flags, get_platform_stats,
    get_loan_applications, create_notification
)

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.get("/dashboard")
async def admin_dashboard(token_data: dict = Depends(require_role(["admin"]))):
    stats = get_platform_stats()
    users = get_all_users()
    risk_flags = get_risk_flags()

    gig_workers = [u for u in users if u.get('role') == 'gig_worker']
    banks = [u for u in users if u.get('role') == 'bank']

    stats['gig_workers'] = len(gig_workers)
    stats['banks'] = len(banks)
    stats['admins'] = len([u for u in users if u.get('role') == 'admin'])
    stats['active_risk_flags'] = len([f for f in risk_flags if f.get('status') == 'active'])

    return {
        'stats': stats,
        'recent_users': sorted(users, key=lambda x: x.get('created_at', ''), reverse=True)[:10],
        'recent_risk_flags': risk_flags[:10]
    }


@router.get("/users")
async def list_users(
    role: str = None,
    token_data: dict = Depends(require_role(["admin"]))
):
    users = get_all_users(role=role)
    # Remove sensitive data
    for user in users:
        user.pop('password_hash', None)
    return {"users": users, "total": len(users)}


@router.post("/users/manage")
async def manage_user(
    data: dict,
    token_data: dict = Depends(require_role(["admin"]))
):
    user_id = data.get('user_id')
    action = data.get('action')
    reason = data.get('reason', '')

    if action not in ('activate', 'deactivate', 'flag'):
        raise HTTPException(status_code=400, detail="Invalid action")

    user = get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if action == 'activate':
        update_user(user_id, {'is_active': True})
        create_notification(user_id, "Your account has been reactivated", "success")
    elif action == 'deactivate':
        update_user(user_id, {'is_active': False})
        create_notification(user_id, f"Your account has been suspended: {reason}", "warning")
    elif action == 'flag':
        update_user(user_id, {'flagged': True, 'flag_reason': reason})
        create_notification(user_id, "Your account has been flagged for review", "warning")

    return {"message": f"User {action}d successfully"}


@router.get("/banks")
async def list_banks(token_data: dict = Depends(require_role(["admin"]))):
    banks = get_all_banks()
    return {"banks": banks}


@router.post("/banks")
async def add_bank(
    data: dict,
    token_data: dict = Depends(require_role(["admin"]))
):
    bank_id = create_bank(data)
    return {"bank_id": bank_id, "message": "Bank added successfully"}


@router.get("/fraud-monitoring")
async def fraud_monitoring(token_data: dict = Depends(require_role(["admin"]))):
    risk_flags = get_risk_flags()
    users = get_all_users()
    applications = get_loan_applications()

    # Detect suspicious patterns
    suspicious = []
    for user in users:
        user_apps = [a for a in applications if a.get('user_id') == user.get('id')]
        if len(user_apps) > 5:
            suspicious.append({
                'user_id': user.get('id'),
                'email': user.get('email'),
                'flag': 'Multiple loan applications',
                'count': len(user_apps),
                'severity': 'medium'
            })
        rejected_apps = [a for a in user_apps if a.get('status') == 'rejected']
        if len(rejected_apps) > 3:
            suspicious.append({
                'user_id': user.get('id'),
                'email': user.get('email'),
                'flag': 'Multiple rejected applications',
                'count': len(rejected_apps),
                'severity': 'high'
            })

    return {
        'risk_flags': risk_flags,
        'suspicious_activities': suspicious,
        'total_flags': len(risk_flags),
        'active_flags': len([f for f in risk_flags if f.get('status') == 'active'])
    }


@router.get("/analytics")
async def platform_analytics(token_data: dict = Depends(require_role(["admin"]))):
    stats = get_platform_stats()
    users = get_all_users()
    applications = get_loan_applications()

    # User growth simulation (last 7 days)
    from datetime import datetime, timedelta, timezone
    now = datetime.now(timezone.utc)
    daily_signups = []
    for i in range(7):
        day = (now - timedelta(days=i)).strftime('%Y-%m-%d')
        count = sum(1 for u in users if u.get('created_at', '').startswith(day))
        daily_signups.append({'date': day, 'count': count})

    # Loan amount distribution
    amounts = [a.get('amount', 0) for a in applications]
    amount_ranges = {
        '< 25K': sum(1 for a in amounts if a < 25000),
        '25K-50K': sum(1 for a in amounts if 25000 <= a < 50000),
        '50K-1L': sum(1 for a in amounts if 50000 <= a < 100000),
        '1L-2.5L': sum(1 for a in amounts if 100000 <= a < 250000),
        '> 2.5L': sum(1 for a in amounts if a >= 250000)
    }

    return {
        'overview': stats,
        'daily_signups': daily_signups,
        'loan_amount_distribution': amount_ranges,
        'user_roles': {
            'gig_workers': len([u for u in users if u.get('role') == 'gig_worker']),
            'banks': len([u for u in users if u.get('role') == 'bank']),
            'admins': len([u for u in users if u.get('role') == 'admin'])
        }
    }
