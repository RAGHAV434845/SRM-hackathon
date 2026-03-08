"""
Scoring & ML Prediction Routes
"""

from fastapi import APIRouter, Depends, HTTPException
from app.models.schemas import FinancialProfile, ScoreResponse, SimulationRequest
from app.utils.jwt_handler import verify_token
from app.ml_models.predictor import predict_loan_approval, predict_credit_risk
from app.services.firebase_service import (
    save_financial_profile, get_financial_profile, get_loans,
    save_trust_score, save_credit_history
)
from app.utils.helpers import calculate_trust_score, calculate_financial_stress
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'ml_pipeline'))
from feature_engineering import prepare_gig_worker_features
from shap_explainer import generate_eligibility_score, get_shap_explanation

router = APIRouter(prefix="/api/scoring", tags=["Scoring & ML"])


@router.post("/calculate-score")
async def calculate_score(
    profile: FinancialProfile,
    token_data: dict = Depends(verify_token)
):
    user_id = token_data["user_id"]
    profile_dict = profile.model_dump()

    # Save profile
    save_financial_profile(user_id, profile_dict)

    # Prepare features
    features = prepare_gig_worker_features(profile_dict)

    # Get predictions
    loan_result = predict_loan_approval(features['loan_features'])
    risk_result = predict_credit_risk(features['credit_features'])

    # Generate eligibility score
    loan_prob = loan_result['approval_probability'] / 100
    risk_prob = risk_result['default_probability'] / 100
    eligibility = generate_eligibility_score(loan_prob, risk_prob, profile_dict)

    # Get SHAP explanations
    from app.ml_models.predictor import get_loan_model, get_credit_model
    import numpy as np

    loan_model, loan_scaler, loan_feature_info = get_loan_model()
    explanation = {'positive_factors': [], 'negative_factors': []}

    if loan_model is not None and loan_feature_info is not None:
        feature_names = loan_feature_info['features']
        X = np.array([[features['loan_features'].get(f, 0) for f in feature_names]])
        X_scaled = loan_scaler.transform(X)
        explanation = get_shap_explanation(loan_model, X_scaled, feature_names, 'loan')

    # Generate recommendations
    recommendations = _generate_recommendations(profile_dict, eligibility, risk_result)

    # Save credit history
    save_credit_history(user_id, {
        'eligibility_score': eligibility['eligibility_score'],
        'risk_level': eligibility['risk_level'],
        'loan_approval_probability': loan_result['approval_probability'],
        'risk_probability': risk_result['default_probability']
    })

    # Calculate and save trust score
    loan_history = get_loans(user_id)
    trust = calculate_trust_score(profile_dict, loan_history)
    save_trust_score(user_id, trust)

    return {
        'eligibility_score': eligibility['eligibility_score'],
        'risk_level': eligibility['risk_level'],
        'loan_approval_probability': loan_result['approval_probability'],
        'risk_probability': risk_result['default_probability'],
        'score_breakdown': eligibility['score_breakdown'],
        'positive_factors': explanation.get('positive_factors', []),
        'negative_factors': explanation.get('negative_factors', []),
        'recommendations': recommendations,
        'trust_score': trust['trust_score'],
        'trust_grade': trust['grade']
    }


@router.post("/simulate-score")
async def simulate_score(
    request: SimulationRequest,
    token_data: dict = Depends(verify_token)
):
    base = request.base_profile.model_dump()
    simulated = {**base, **request.simulated_changes}

    # Calculate both scores
    base_features = prepare_gig_worker_features(base)
    sim_features = prepare_gig_worker_features(simulated)

    base_loan = predict_loan_approval(base_features['loan_features'])
    sim_loan = predict_loan_approval(sim_features['loan_features'])

    base_risk = predict_credit_risk(base_features['credit_features'])
    sim_risk = predict_credit_risk(sim_features['credit_features'])

    base_eligibility = generate_eligibility_score(
        base_loan['approval_probability'] / 100,
        base_risk['default_probability'] / 100,
        base
    )
    sim_eligibility = generate_eligibility_score(
        sim_loan['approval_probability'] / 100,
        sim_risk['default_probability'] / 100,
        simulated
    )

    return {
        'base_score': base_eligibility['eligibility_score'],
        'simulated_score': sim_eligibility['eligibility_score'],
        'score_change': round(
            sim_eligibility['eligibility_score'] - base_eligibility['eligibility_score'], 1
        ),
        'base_approval_prob': base_loan['approval_probability'],
        'simulated_approval_prob': sim_loan['approval_probability'],
        'base_risk': base_risk['risk_level'],
        'simulated_risk': sim_risk['risk_level'],
        'improvements': _identify_improvements(base, simulated, base_eligibility, sim_eligibility)
    }


@router.post("/predict-approval")
async def predict_approval(
    profile: FinancialProfile,
    token_data: dict = Depends(verify_token)
):
    features = prepare_gig_worker_features(profile.model_dump())
    loan_result = predict_loan_approval(features['loan_features'])
    risk_result = predict_credit_risk(features['credit_features'])

    return {
        'loan_prediction': loan_result,
        'risk_prediction': risk_result
    }


@router.get("/financial-health")
async def get_financial_health(token_data: dict = Depends(verify_token)):
    user_id = token_data["user_id"]
    profile = get_financial_profile(user_id)

    if not profile:
        raise HTTPException(status_code=404, detail="Financial profile not found. Submit your profile first.")

    stress = calculate_financial_stress(profile)
    loan_history = get_loans(user_id)
    trust = calculate_trust_score(profile, loan_history)

    income = profile.get('monthly_income', 0)
    expenses = profile.get('monthly_expenses', 0)
    savings = profile.get('savings', 0)

    return {
        'income_summary': {
            'monthly_income': income,
            'monthly_expenses': expenses,
            'monthly_savings': income - expenses,
            'savings_rate': round((income - expenses) / income * 100, 1) if income > 0 else 0,
            'total_savings': savings
        },
        'stress_meter': stress,
        'trust_score': trust,
        'loan_summary': {
            'total_loans': len(loan_history),
            'active_loans': sum(1 for l in loan_history if l.get('status') in ('approved', 'disbursed')),
            'completed_loans': sum(1 for l in loan_history if l.get('status') == 'completed')
        }
    }


@router.get("/trust-score")
async def get_trust_score_endpoint(token_data: dict = Depends(verify_token)):
    user_id = token_data["user_id"]
    profile = get_financial_profile(user_id)

    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    loan_history = get_loans(user_id)
    trust = calculate_trust_score(profile, loan_history)
    save_trust_score(user_id, trust)

    return trust


@router.get("/improvement-plan")
async def get_improvement_plan(token_data: dict = Depends(verify_token)):
    user_id = token_data["user_id"]
    profile = get_financial_profile(user_id)

    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    plan = _generate_90_day_plan(profile)
    return plan


def _generate_recommendations(profile, eligibility, risk):
    recs = []
    score = eligibility['eligibility_score']
    income = profile.get('monthly_income', 0)
    expenses = profile.get('monthly_expenses', 0)
    savings = profile.get('savings', 0)
    digital = profile.get('digital_payment_percentage', 0)

    if score < 50:
        recs.append("Build 3 months of expenses as emergency savings")
    if expenses / (income + 1) > 0.7:
        recs.append("Reduce monthly expenses to below 70% of income")
    if digital < 60:
        recs.append("Increase digital payment usage for better traceability")
    if savings < income * 3:
        recs.append("Build savings to at least 3x monthly income")
    if profile.get('credit_history', 0) == 0:
        recs.append("Build credit history with a small secured credit card")
    if profile.get('gig_experience_months', 0) < 12:
        recs.append("Continue building gig work experience for stronger profile")
    if risk['risk_level'] in ('HIGH', 'VERY_HIGH'):
        recs.append("Consider reducing requested loan amount")
    if not recs:
        recs.append("Your profile looks strong! You're eligible for premium loan products")

    return recs


def _identify_improvements(base, simulated, base_elig, sim_elig):
    improvements = []
    for key in simulated:
        if key in base and simulated[key] != base[key]:
            improvements.append({
                'factor': key,
                'from': base[key],
                'to': simulated[key],
                'impact': 'positive' if sim_elig['eligibility_score'] > base_elig['eligibility_score'] else 'negative'
            })
    return improvements


def _generate_90_day_plan(profile):
    income = profile.get('monthly_income', 0)
    expenses = profile.get('monthly_expenses', 0)
    savings = profile.get('savings', 0)
    digital = profile.get('digital_payment_percentage', 0)

    plan = {
        'title': '90-Day Loan Readiness Improvement Plan',
        'phases': [
            {
                'phase': 'Month 1: Foundation',
                'weeks': [
                    {'week': 1, 'tasks': [
                        'Set up a dedicated savings account',
                        'Track all income and expenses for 7 days',
                        f'Target savings: ₹{int(income * 0.1):,}/month'
                    ]},
                    {'week': 2, 'tasks': [
                        'Switch to digital payments for all transactions',
                        'Register on at least 2 gig platforms',
                        'Set up autopay for any existing bills'
                    ]},
                    {'week': 3, 'tasks': [
                        'Identify 3 expense categories to reduce by 10%',
                        'Apply for a secured credit card if no credit history',
                        'Start maintaining income proof documents'
                    ]},
                    {'week': 4, 'tasks': [
                        'Review month-end savings vs target',
                        'Ensure all payments are made on time',
                        'Update your GIGCREDIT financial profile'
                    ]}
                ]
            },
            {
                'phase': 'Month 2: Growth',
                'weeks': [
                    {'week': 5, 'tasks': [
                        f'Increase savings target to ₹{int(income * 0.15):,}/month',
                        'Diversify income across gig platforms',
                        'Maintain 100% digital payment record'
                    ]},
                    {'week': 6, 'tasks': [
                        'Build emergency fund milestone: 1 month expenses',
                        'Make timely credit card payment if applicable',
                        'Document consistent income proof'
                    ]},
                    {'week': 7, 'tasks': [
                        'Reduce unnecessary subscriptions',
                        'Explore higher-paying gig opportunities',
                        'Re-calculate your loan eligibility score'
                    ]},
                    {'week': 8, 'tasks': [
                        'Review progress against Month 1',
                        'Adjust budget based on actual spending patterns',
                        'Set up income alerts for gig payments'
                    ]}
                ]
            },
            {
                'phase': 'Month 3: Optimization',
                'weeks': [
                    {'week': 9, 'tasks': [
                        f'Target savings: ₹{int(income * 0.2):,}/month',
                        'Emergency fund goal: 2 months expenses',
                        'Apply for loan pre-approval check'
                    ]},
                    {'week': 10, 'tasks': [
                        'Collect 3 months of bank statements',
                        'Prepare all documentation for loan application',
                        'Review and improve your trust score'
                    ]},
                    {'week': 11, 'tasks': [
                        'Compare loan products on GIGCREDIT marketplace',
                        'Use What-If simulator to find best loan amount',
                        'Ensure zero missed payments on record'
                    ]},
                    {'week': 12, 'tasks': [
                        'Submit loan application with full documentation',
                        'Celebrate your improved financial profile!',
                        'Plan ongoing financial health maintenance'
                    ]}
                ]
            }
        ],
        'expected_improvement': {
            'score_increase': '15-25 points',
            'savings_target': f'₹{int(income * 0.2 * 3):,}',
            'digital_payment_target': '90%+'
        }
    }

    return plan
