"""
Feature Engineering for GIGCREDIT ML Pipeline
"""

import pandas as pd
import numpy as np
from sklearn.preprocessing import LabelEncoder


def engineer_features_loan(df):
    """Engineer features for Loan Prediction dataset"""
    df = df.copy()

    # Encode categorical variables
    le_gender = LabelEncoder()
    df['Gender_enc'] = le_gender.fit_transform(df['Gender'])

    le_married = LabelEncoder()
    df['Married_enc'] = le_married.fit_transform(df['Married'])

    le_education = LabelEncoder()
    df['Education_enc'] = le_education.fit_transform(df['Education'])

    le_self_employed = LabelEncoder()
    df['Self_Employed_enc'] = le_self_employed.fit_transform(df['Self_Employed'])

    le_property = LabelEncoder()
    df['Property_Area_enc'] = le_property.fit_transform(df['Property_Area'])

    df['Dependents'] = df['Dependents'].replace('3+', 3).fillna(0).astype(int)
    df['Dependents_enc'] = df['Dependents']

    # Engineered features
    df['TotalIncome'] = df['ApplicantIncome'] + df['CoapplicantIncome']
    df['IncomeToLoan'] = df['TotalIncome'] / (df['LoanAmount'] + 1)
    df['EMI'] = df['LoanAmount'] / (df['Loan_Amount_Term'] + 1)
    df['BalanceIncome'] = df['TotalIncome'] - (df['EMI'] * 1000)

    return df


def engineer_features_credit(df):
    """Engineer features for Credit Risk dataset"""
    df = df.copy()

    # Encode categorical variables
    home_map = {'RENT': 0, 'MORTGAGE': 1, 'OWN': 2, 'OTHER': 3}
    df['home_ownership_enc'] = df['person_home_ownership'].map(home_map).fillna(3)

    intent_map = {
        'EDUCATION': 0, 'MEDICAL': 1, 'VENTURE': 2,
        'PERSONAL': 3, 'DEBTCONSOLIDATION': 4, 'HOMEIMPROVEMENT': 5
    }
    df['loan_intent_enc'] = df['loan_intent'].map(intent_map).fillna(3)

    grade_map = {'A': 0, 'B': 1, 'C': 2, 'D': 3, 'E': 4, 'F': 5, 'G': 6}
    df['loan_grade_enc'] = df['loan_grade'].map(grade_map).fillna(3)

    df['default_on_file_enc'] = (df['cb_person_default_on_file'] == 'Y').astype(int)

    # Engineered features
    df['income_to_age'] = df['person_income'] / (df['person_age'] + 1)
    df['loan_to_income'] = df['loan_amnt'] / (df['person_income'] + 1)
    df['credit_age_ratio'] = df['cb_person_cred_hist_length'] / (df['person_age'] + 1)

    return df


def prepare_gig_worker_features(profile: dict) -> dict:
    """
    Convert gig worker financial profile into model-ready features.
    Maps gig worker data to both model feature spaces.
    """
    monthly_income = profile.get('monthly_income', 0)
    annual_income = monthly_income * 12
    savings = profile.get('savings', 0)
    expenses = profile.get('monthly_expenses', 0)
    loan_amount = profile.get('loan_amount_requested', 0)
    existing_emi = profile.get('existing_emi', 0)
    digital_payment_pct = profile.get('digital_payment_percentage', 0)
    gig_months = profile.get('gig_experience_months', 0)
    credit_history = profile.get('credit_history', 1)
    dependents = profile.get('dependents', 0)
    age = profile.get('age', 25)

    # Loan approval features
    loan_features = {
        'ApplicantIncome': monthly_income,
        'CoapplicantIncome': 0,
        'LoanAmount': loan_amount / 1000,
        'Loan_Amount_Term': profile.get('loan_term', 360),
        'Credit_History': credit_history,
        'Gender_enc': 1,
        'Married_enc': profile.get('married', 0),
        'Education_enc': profile.get('education', 1),
        'Self_Employed_enc': 1,  # Gig workers are self-employed
        'Property_Area_enc': profile.get('property_area', 2),
        'Dependents_enc': min(dependents, 3),
        'TotalIncome': monthly_income,
        'IncomeToLoan': monthly_income / (loan_amount / 1000 + 1),
        'EMI': (loan_amount / 1000) / (profile.get('loan_term', 360) + 1),
        'BalanceIncome': monthly_income - existing_emi
    }

    # Credit risk features
    credit_features = {
        'person_age': age,
        'person_income': annual_income,
        'person_emp_length': gig_months / 12,
        'loan_amnt': loan_amount,
        'loan_int_rate': profile.get('interest_rate', 12.0),
        'loan_percent_income': loan_amount / (annual_income + 1),
        'cb_person_cred_hist_length': profile.get('credit_history_length', 2),
        'home_ownership_enc': profile.get('home_ownership', 0),
        'loan_intent_enc': profile.get('loan_intent', 3),
        'loan_grade_enc': _calculate_loan_grade(profile),
        'default_on_file_enc': profile.get('default_on_file', 0),
        'income_to_age': annual_income / (age + 1),
        'loan_to_income': loan_amount / (annual_income + 1),
        'credit_age_ratio': profile.get('credit_history_length', 2) / (age + 1)
    }

    return {
        'loan_features': loan_features,
        'credit_features': credit_features
    }


def _calculate_loan_grade(profile: dict) -> int:
    """Calculate loan grade based on gig worker profile"""
    score = 0
    income = profile.get('monthly_income', 0)
    savings = profile.get('savings', 0)
    credit = profile.get('credit_history', 0)

    if income > 50000:
        score += 2
    elif income > 25000:
        score += 1

    if savings > 100000:
        score += 2
    elif savings > 50000:
        score += 1

    if credit == 1:
        score += 2

    grade_map = {6: 0, 5: 0, 4: 1, 3: 1, 2: 2, 1: 3, 0: 4}
    return grade_map.get(score, 3)
