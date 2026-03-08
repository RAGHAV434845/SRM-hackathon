"""
SHAP Explainability Module for GIGCREDIT
Provides human-readable explanations for loan decisions
"""

import numpy as np
import pickle
import os
import json

MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'ml_models', 'saved')

FEATURE_LABELS = {
    # Loan approval features
    'ApplicantIncome': 'Monthly Income',
    'CoapplicantIncome': 'Co-applicant Income',
    'LoanAmount': 'Loan Amount',
    'Loan_Amount_Term': 'Loan Term',
    'Credit_History': 'Credit History',
    'Gender_enc': 'Gender',
    'Married_enc': 'Marital Status',
    'Education_enc': 'Education Level',
    'Self_Employed_enc': 'Self Employment',
    'Property_Area_enc': 'Property Area',
    'Dependents_enc': 'Dependents',
    'TotalIncome': 'Total Income',
    'IncomeToLoan': 'Income-to-Loan Ratio',
    'EMI': 'Estimated EMI',
    'BalanceIncome': 'Balance After EMI',
    # Credit risk features
    'person_age': 'Age',
    'person_income': 'Annual Income',
    'person_emp_length': 'Employment Length',
    'loan_amnt': 'Loan Amount',
    'loan_int_rate': 'Interest Rate',
    'loan_percent_income': 'Loan as % of Income',
    'cb_person_cred_hist_length': 'Credit History Length',
    'home_ownership_enc': 'Home Ownership',
    'loan_intent_enc': 'Loan Purpose',
    'loan_grade_enc': 'Loan Grade',
    'default_on_file_enc': 'Previous Default',
    'income_to_age': 'Income to Age Ratio',
    'loan_to_income': 'Loan to Income Ratio',
    'credit_age_ratio': 'Credit Age Ratio'
}


def get_shap_explanation(model, features_array, feature_names, model_type='loan'):
    """
    Generate SHAP-style explanations using tree-based feature contributions.
    Uses TreeSHAP-compatible approach via feature importance + individual prediction analysis.
    """
    try:
        import shap
        explainer = shap.TreeExplainer(model)
        shap_values = explainer.shap_values(features_array)

        if isinstance(shap_values, list):
            # Older SHAP: list of arrays per class
            sv = shap_values[1][0] if len(shap_values) > 1 else shap_values[0][0]
        elif shap_values.ndim == 3:
            # Newer SHAP (>=0.50): shape (n_samples, n_features, n_classes)
            sv = shap_values[0, :, 1] if shap_values.shape[2] > 1 else shap_values[0, :, 0]
        else:
            sv = shap_values[0]

        explanation = _format_shap_explanation(sv, feature_names)
        return explanation

    except ImportError:
        # Fallback: use permutation-based importance approximation
        return _approximate_explanation(model, features_array, feature_names)


def _format_shap_explanation(shap_values, feature_names):
    """Format SHAP values into human-readable explanation"""
    contributions = []
    for i, (name, sv) in enumerate(zip(feature_names, shap_values)):
        label = FEATURE_LABELS.get(name, name)
        contributions.append({
            'feature': name,
            'label': label,
            'shap_value': float(sv),
            'impact': 'positive' if sv > 0 else 'negative',
            'magnitude': abs(float(sv))
        })

    contributions.sort(key=lambda x: x['magnitude'], reverse=True)

    positive_factors = [c for c in contributions if c['impact'] == 'positive'][:5]
    negative_factors = [c for c in contributions if c['impact'] == 'negative'][:5]

    return {
        'positive_factors': [
            {'factor': c['label'], 'impact': round(c['magnitude'] * 100, 1)}
            for c in positive_factors
        ],
        'negative_factors': [
            {'factor': c['label'], 'impact': round(c['magnitude'] * 100, 1)}
            for c in negative_factors
        ],
        'all_contributions': contributions[:10]
    }


def _approximate_explanation(model, features_array, feature_names):
    """Approximate SHAP using model feature importances and feature deviations"""
    importances = model.feature_importances_
    base_prob = model.predict_proba(features_array)[0][1]

    contributions = []
    for i, (name, imp) in enumerate(zip(feature_names, importances)):
        label = FEATURE_LABELS.get(name, name)
        # Use importance * sign of deviation from mean as approximation
        val = features_array[0][i] if len(features_array.shape) > 1 else features_array[i]
        direction = 1 if val > 0 else -1
        approx_shap = imp * direction * (base_prob - 0.5) * 2

        contributions.append({
            'feature': name,
            'label': label,
            'shap_value': float(approx_shap),
            'impact': 'positive' if approx_shap > 0 else 'negative',
            'magnitude': abs(float(approx_shap))
        })

    contributions.sort(key=lambda x: x['magnitude'], reverse=True)

    positive_factors = [c for c in contributions if c['impact'] == 'positive'][:5]
    negative_factors = [c for c in contributions if c['impact'] == 'negative'][:5]

    return {
        'positive_factors': [
            {'factor': c['label'], 'impact': round(c['magnitude'] * 100, 1)}
            for c in positive_factors
        ],
        'negative_factors': [
            {'factor': c['label'], 'impact': round(c['magnitude'] * 100, 1)}
            for c in negative_factors
        ],
        'all_contributions': contributions[:10]
    }


def generate_eligibility_score(loan_prob, risk_prob, profile):
    """
    Generate a composite eligibility score (0-100) from model outputs and profile data.
    Primarily driven by loan approval probability with adjustments from risk and profile.
    """
    # Blended base score: weighted average of approval prob and inverse risk (max 80)
    # Approval probability weighted 85%, risk-free probability weighted 15%
    blended_prob = loan_prob * 0.85 + (1 - risk_prob) * 0.15
    base_score = blended_prob * 80

    # Income stability bonus (max 3)
    income = profile.get('monthly_income', 0)
    expenses = profile.get('monthly_expenses', 0)
    savings = profile.get('savings', 0)
    income_stability = min(3, (income - expenses) / (income + 1) * 6) if income > 0 else 0

    # Digital payment bonus (max 3)
    digital_bonus = min(3, profile.get('digital_payment_percentage', 0) / 25)

    # Credit history bonus (max 7)
    credit_bonus = 7 if profile.get('credit_history', 0) == 1 else 0

    # Savings bonus (max 2)
    savings_bonus = min(2, savings / (income * 3 + 1) * 5) if income > 0 else 0

    total_score = base_score + income_stability + digital_bonus + credit_bonus + savings_bonus
    total_score = max(0, min(100, total_score))

    # Determine risk level
    if total_score >= 75:
        risk_level = 'LOW'
    elif total_score >= 50:
        risk_level = 'MEDIUM'
    elif total_score >= 30:
        risk_level = 'HIGH'
    else:
        risk_level = 'VERY_HIGH'

    return {
        'eligibility_score': round(total_score, 1),
        'risk_level': risk_level,
        'score_breakdown': {
            'base_approval_score': round(base_score, 1),
            'income_stability': round(income_stability, 1),
            'digital_payment_bonus': round(digital_bonus, 1),
            'credit_history_bonus': round(credit_bonus, 1),
            'savings_bonus': round(savings_bonus, 1)
        }
    }
