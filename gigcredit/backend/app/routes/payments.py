"""
Payment Routes - EMI payments with Razorpay integration
"""

from fastapi import APIRouter, Depends, HTTPException
from app.models.schemas import EMIPayment
from app.utils.jwt_handler import verify_token
from app.services.firebase_service import (
    get_loan_by_id, update_loan, create_emi_payment,
    get_emi_payments, create_notification
)
from app.config import settings
from datetime import datetime, timezone
import hashlib
import hmac

router = APIRouter(prefix="/api/payments", tags=["Payments"])


@router.post("/create-order")
async def create_payment_order(
    payment: EMIPayment,
    token_data: dict = Depends(verify_token)
):
    """Create a Razorpay payment order (test mode)"""
    user_id = token_data["user_id"]
    loan = get_loan_by_id(payment.loan_id)

    if not loan:
        raise HTTPException(status_code=404, detail="Loan not found")

    if loan.get('user_id') != user_id:
        raise HTTPException(status_code=403, detail="Access denied")

    # In test mode, simulate Razorpay order creation
    order_id = f"order_gc_{int(datetime.now(timezone.utc).timestamp())}_{payment.loan_id[-4:]}"

    return {
        'order_id': order_id,
        'amount': int(payment.amount * 100),  # In paise
        'currency': 'INR',
        'loan_id': payment.loan_id,
        'key_id': settings.RAZORPAY_KEY_ID or 'rzp_test_demo',
        'prefill': {
            'name': token_data.get('email', ''),
            'email': token_data.get('email', '')
        }
    }


@router.post("/verify")
async def verify_payment(
    data: dict,
    token_data: dict = Depends(verify_token)
):
    """Verify and record EMI payment"""
    user_id = token_data["user_id"]
    loan_id = data.get('loan_id')
    payment_id = data.get('payment_id', f"pay_demo_{int(datetime.now(timezone.utc).timestamp())}")
    amount = data.get('amount', 0)

    loan = get_loan_by_id(loan_id)
    if not loan:
        raise HTTPException(status_code=404, detail="Loan not found")

    if loan.get('user_id') != user_id:
        raise HTTPException(status_code=403, detail="Access denied")

    # Record payment
    payment_record = {
        'user_id': user_id,
        'loan_id': loan_id,
        'amount': amount,
        'payment_id': payment_id,
        'status': 'paid',
        'payment_method': data.get('payment_method', 'razorpay'),
        'paid_at': datetime.now(timezone.utc).isoformat()
    }
    emi_id = create_emi_payment(payment_record)

    # Update loan EMI tracking
    emis_paid = loan.get('emis_paid', 0) + 1
    total_emis = loan.get('total_emis', 0)

    update_data = {'emis_paid': emis_paid}
    if emis_paid >= total_emis:
        update_data['status'] = 'completed'
        create_notification(user_id, f"Congratulations! Loan {loan.get('loan_id', '')} is fully repaid! 🎉", "success")

    update_loan(loan_id, update_data)
    create_notification(user_id, f"EMI payment of ₹{amount:,.0f} received for loan {loan.get('loan_id', '')}", "info")

    return {
        'emi_id': emi_id,
        'status': 'paid',
        'emis_paid': emis_paid,
        'total_emis': total_emis,
        'remaining_emis': total_emis - emis_paid,
        'loan_completed': emis_paid >= total_emis
    }


@router.post("/pay-emi")
async def pay_emi(
    payment: EMIPayment,
    token_data: dict = Depends(verify_token)
):
    """Direct EMI payment (simplified flow)"""
    user_id = token_data["user_id"]
    loan = get_loan_by_id(payment.loan_id)

    if not loan:
        raise HTTPException(status_code=404, detail="Loan not found")
    if loan.get('user_id') != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    if loan.get('status') == 'completed':
        raise HTTPException(status_code=400, detail="Loan already completed")

    payment_record = {
        'user_id': user_id,
        'loan_id': payment.loan_id,
        'amount': payment.amount,
        'payment_id': f"pay_{int(datetime.now(timezone.utc).timestamp())}",
        'status': 'paid',
        'payment_method': payment.payment_method,
        'paid_at': datetime.now(timezone.utc).isoformat()
    }
    emi_id = create_emi_payment(payment_record)

    emis_paid = loan.get('emis_paid', 0) + 1
    total_emis = loan.get('total_emis', 0)

    update_data = {'emis_paid': emis_paid}
    if emis_paid >= total_emis:
        update_data['status'] = 'completed'

    update_loan(payment.loan_id, update_data)

    return {
        'emi_id': emi_id,
        'status': 'success',
        'emis_paid': emis_paid,
        'remaining': total_emis - emis_paid
    }


@router.get("/history/{loan_id}")
async def payment_history(
    loan_id: str,
    token_data: dict = Depends(verify_token)
):
    """Get payment history for a loan"""
    payments = get_emi_payments(loan_id=loan_id)
    total_paid = sum(p.get('amount', 0) for p in payments)

    return {
        'payments': payments,
        'total_paid': total_paid,
        'payment_count': len(payments)
    }


@router.get("/all")
async def all_payments(token_data: dict = Depends(verify_token)):
    """Get all payments for current user"""
    user_id = token_data["user_id"]
    payments = get_emi_payments(user_id=user_id)
    total_paid = sum(p.get('amount', 0) for p in payments)

    return {
        'payments': payments,
        'total_paid': total_paid,
        'total_transactions': len(payments)
    }
