"""
Utility helpers
"""

import hashlib
import secrets
import re
from datetime import datetime, timezone


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    hashed = hashlib.pbkdf2_hmac('sha256', password.encode(), salt.encode(), 100000)
    return f"{salt}${hashed.hex()}"


def verify_password(password: str, hashed: str) -> bool:
    try:
        salt, hash_hex = hashed.split('$')
        new_hash = hashlib.pbkdf2_hmac('sha256', password.encode(), salt.encode(), 100000)
        return new_hash.hex() == hash_hex
    except (ValueError, AttributeError):
        return False


def generate_loan_id() -> str:
    return f"GC-{secrets.token_hex(4).upper()}"


def generate_emi_schedule(principal: float, annual_rate: float, tenure_months: int) -> list:
    """Generate EMI payment schedule"""
    monthly_rate = annual_rate / 12 / 100
    if monthly_rate == 0:
        emi = principal / tenure_months
    else:
        emi = principal * monthly_rate * (1 + monthly_rate) ** tenure_months / (
            (1 + monthly_rate) ** tenure_months - 1
        )

    schedule = []
    balance = principal
    for month in range(1, tenure_months + 1):
        interest = balance * monthly_rate
        principal_component = emi - interest
        balance -= principal_component
        schedule.append({
            'month': month,
            'emi_amount': round(emi, 2),
            'principal': round(principal_component, 2),
            'interest': round(interest, 2),
            'balance': round(max(0, balance), 2),
            'status': 'pending',
            'due_date': None
        })

    return schedule


def calculate_trust_score(profile: dict, loan_history: list) -> dict:
    """Calculate gig worker trust score (0-100)"""
    score = 50  # Base score

    # Income consistency
    income = profile.get('monthly_income', 0)
    if income > 40000:
        score += 10
    elif income > 20000:
        score += 5

    # Savings ratio
    savings = profile.get('savings', 0)
    if income > 0:
        savings_ratio = savings / (income * 6)
        score += min(10, savings_ratio * 15)

    # Digital footprint
    digital_pct = profile.get('digital_payment_percentage', 0)
    score += min(5, digital_pct / 20)

    # Gig experience
    months = profile.get('gig_experience_months', 0)
    score += min(10, months / 6)

    # Loan history
    completed = sum(1 for l in loan_history if l.get('status') == 'completed')
    defaulted = sum(1 for l in loan_history if l.get('status') == 'defaulted')
    score += completed * 5
    score -= defaulted * 15

    # Credit history
    if profile.get('credit_history', 0) == 1:
        score += 10

    return {
        'trust_score': round(max(0, min(100, score)), 1),
        'grade': _trust_grade(score),
        'factors': {
            'income_stability': min(10, (income / 5000)),
            'savings_health': min(10, savings_ratio * 15) if income > 0 else 0,
            'digital_presence': min(5, digital_pct / 20),
            'experience': min(10, months / 6),
            'repayment_history': max(-15, completed * 5 - defaulted * 15),
            'credit_record': 10 if profile.get('credit_history', 0) == 1 else 0
        }
    }


def _trust_grade(score: float) -> str:
    if score >= 85:
        return 'A+'
    elif score >= 75:
        return 'A'
    elif score >= 65:
        return 'B+'
    elif score >= 55:
        return 'B'
    elif score >= 45:
        return 'C'
    elif score >= 35:
        return 'D'
    return 'F'


def calculate_financial_stress(profile: dict) -> dict:
    """Calculate financial stress meter"""
    income = profile.get('monthly_income', 1)
    expenses = profile.get('monthly_expenses', 0)
    emi = profile.get('existing_emi', 0)
    savings = profile.get('savings', 0)

    expense_ratio = expenses / income if income > 0 else 1
    emi_ratio = emi / income if income > 0 else 0
    savings_months = savings / (expenses + 1) if expenses > 0 else 0

    stress_score = 0
    stress_score += min(40, expense_ratio * 50)
    stress_score += min(30, emi_ratio * 60)
    stress_score += max(0, 20 - savings_months * 5)
    stress_score += 10 if profile.get('dependents', 0) > 2 else 0

    stress_score = max(0, min(100, stress_score))

    if stress_score < 30:
        level = 'LOW'
    elif stress_score < 50:
        level = 'MODERATE'
    elif stress_score < 70:
        level = 'HIGH'
    else:
        level = 'CRITICAL'

    return {
        'stress_score': round(stress_score, 1),
        'stress_level': level,
        'breakdown': {
            'expense_burden': round(expense_ratio * 100, 1),
            'emi_burden': round(emi_ratio * 100, 1),
            'savings_coverage_months': round(savings_months, 1),
            'dependents_impact': profile.get('dependents', 0)
        },
        'recommendations': _stress_recommendations(expense_ratio, emi_ratio, savings_months)
    }


def _stress_recommendations(expense_ratio, emi_ratio, savings_months):
    recs = []
    if expense_ratio > 0.7:
        recs.append("Reduce monthly expenses to below 70% of income")
    if emi_ratio > 0.4:
        recs.append("Your EMI burden is high. Consider consolidating loans")
    if savings_months < 3:
        recs.append("Build an emergency fund of at least 3 months' expenses")
    if expense_ratio < 0.5 and savings_months > 6:
        recs.append("Great financial health! Consider investing surplus savings")
    if not recs:
        recs.append("Your finances look healthy. Maintain current spending habits")
    return recs
