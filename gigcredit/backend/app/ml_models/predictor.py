"""
ML Prediction Service
Loads trained models and makes predictions
"""

import pickle
import os
import json
import numpy as np
from app.config import settings

_loan_model = None
_loan_scaler = None
_loan_features = None
_credit_model = None
_credit_scaler = None
_credit_features = None


def _load_models():
    global _loan_model, _loan_scaler, _loan_features
    global _credit_model, _credit_scaler, _credit_features

    model_dir = settings.MODEL_DIR

    try:
        with open(os.path.join(model_dir, 'loan_approval_model.pkl'), 'rb') as f:
            _loan_model = pickle.load(f)
        with open(os.path.join(model_dir, 'loan_approval_scaler.pkl'), 'rb') as f:
            _loan_scaler = pickle.load(f)
        with open(os.path.join(model_dir, 'loan_approval_features.json'), 'r') as f:
            _loan_features = json.load(f)
    except FileNotFoundError:
        print("WARNING: Loan approval model not found. Run train_model.py first.")

    try:
        with open(os.path.join(model_dir, 'credit_risk_model.pkl'), 'rb') as f:
            _credit_model = pickle.load(f)
        with open(os.path.join(model_dir, 'credit_risk_scaler.pkl'), 'rb') as f:
            _credit_scaler = pickle.load(f)
        with open(os.path.join(model_dir, 'credit_risk_features.json'), 'r') as f:
            _credit_features = json.load(f)
    except FileNotFoundError:
        print("WARNING: Credit risk model not found. Run train_model.py first.")


def get_loan_model():
    if _loan_model is None:
        _load_models()
    return _loan_model, _loan_scaler, _loan_features


def get_credit_model():
    if _credit_model is None:
        _load_models()
    return _credit_model, _credit_scaler, _credit_features


def predict_loan_approval(features: dict) -> dict:
    """Predict loan approval probability"""
    model, scaler, feature_info = get_loan_model()

    if model is None:
        # Fallback heuristic if model not trained yet
        return _heuristic_loan_prediction(features)

    feature_names = feature_info['features']
    X = np.array([[features.get(f, 0) for f in feature_names]])
    X_scaled = scaler.transform(X)

    prob = model.predict_proba(X_scaled)[0]
    prediction = model.predict(X_scaled)[0]

    return {
        'approved': bool(prediction),
        'approval_probability': round(float(prob[1]) * 100, 2),
        'rejection_probability': round(float(prob[0]) * 100, 2),
        'features_used': feature_names,
        'feature_values': X[0].tolist(),
        'scaled_values': X_scaled[0].tolist()
    }


def predict_credit_risk(features: dict) -> dict:
    """Predict credit risk (default probability)"""
    model, scaler, feature_info = get_credit_model()

    if model is None:
        return _heuristic_risk_prediction(features)

    feature_names = feature_info['features']
    X = np.array([[features.get(f, 0) for f in feature_names]])
    X_scaled = scaler.transform(X)

    prob = model.predict_proba(X_scaled)[0]
    prediction = model.predict(X_scaled)[0]

    risk_prob = float(prob[1])
    if risk_prob < 0.2:
        risk_level = 'LOW'
    elif risk_prob < 0.4:
        risk_level = 'MEDIUM'
    elif risk_prob < 0.6:
        risk_level = 'HIGH'
    else:
        risk_level = 'VERY_HIGH'

    return {
        'default_predicted': bool(prediction),
        'default_probability': round(risk_prob * 100, 2),
        'risk_level': risk_level,
        'features_used': feature_names,
        'feature_values': X[0].tolist(),
        'scaled_values': X_scaled[0].tolist()
    }


def _heuristic_loan_prediction(features: dict) -> dict:
    """Simple heuristic fallback"""
    score = 50
    income = features.get('ApplicantIncome', 0) or features.get('TotalIncome', 0)
    loan = features.get('LoanAmount', 0)
    credit = features.get('Credit_History', 0)

    if income > 30000: score += 15
    elif income > 15000: score += 10
    if credit == 1: score += 20
    if loan < income * 0.5: score += 10
    balance = features.get('BalanceIncome', 0)
    if balance > 0: score += 5

    score = max(0, min(100, score))
    return {
        'approved': score >= 50,
        'approval_probability': score,
        'rejection_probability': 100 - score,
        'features_used': list(features.keys()),
        'feature_values': list(features.values()),
        'scaled_values': [],
        'note': 'Using heuristic model. Train ML models for better predictions.'
    }


def _heuristic_risk_prediction(features: dict) -> dict:
    """Simple heuristic fallback for risk"""
    risk = 30
    income = features.get('person_income', 0)
    loan = features.get('loan_amnt', 0)
    rate = features.get('loan_int_rate', 12)
    default = features.get('default_on_file_enc', 0)

    if income < 30000: risk += 15
    if loan / (income + 1) > 0.3: risk += 15
    if rate > 15: risk += 10
    if default == 1: risk += 20

    risk = max(0, min(100, risk))

    if risk < 30: risk_level = 'LOW'
    elif risk < 50: risk_level = 'MEDIUM'
    elif risk < 70: risk_level = 'HIGH'
    else: risk_level = 'VERY_HIGH'

    return {
        'default_predicted': risk >= 50,
        'default_probability': risk,
        'risk_level': risk_level,
        'features_used': list(features.keys()),
        'feature_values': list(features.values()),
        'scaled_values': [],
        'note': 'Using heuristic model.'
    }
