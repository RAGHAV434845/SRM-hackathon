"""
GIGCREDIT ML Pipeline - Model Training
Trains Random Forest models on Loan Prediction + Credit Risk datasets
"""

import pandas as pd
import numpy as np
import pickle
import os
import json
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, roc_auc_score
from feature_engineering import engineer_features_loan, engineer_features_credit
import warnings
warnings.filterwarnings('ignore')

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'ml_models', 'saved')


def load_loan_prediction_data():
    """Load and clean the Loan Prediction dataset"""
    train_path = os.path.join(BASE_DIR, 'train_u6lujuX_CVtuZ9i.csv')
    df = pd.read_csv(train_path)

    # Clean data
    df['Gender'].fillna(df['Gender'].mode()[0], inplace=True)
    df['Married'].fillna(df['Married'].mode()[0], inplace=True)
    df['Dependents'].fillna(df['Dependents'].mode()[0], inplace=True)
    df['Self_Employed'].fillna(df['Self_Employed'].mode()[0], inplace=True)
    df['LoanAmount'].fillna(df['LoanAmount'].median(), inplace=True)
    df['Loan_Amount_Term'].fillna(df['Loan_Amount_Term'].median(), inplace=True)
    df['Credit_History'].fillna(df['Credit_History'].mode()[0], inplace=True)

    # Encode target
    df['Loan_Status'] = df['Loan_Status'].map({'Y': 1, 'N': 0})

    return df


def load_credit_risk_data():
    """Load and clean the Credit Risk dataset"""
    path = os.path.join(BASE_DIR, 'credit_risk_dataset.csv')
    df = pd.read_csv(path)

    # Remove extreme outliers
    df = df[df['person_age'] <= 80]
    df = df[df['person_emp_length'] <= 60]

    # Fill missing values
    df['person_emp_length'].fillna(df['person_emp_length'].median(), inplace=True)
    df['loan_int_rate'].fillna(df['loan_int_rate'].median(), inplace=True)

    return df


def train_loan_approval_model():
    """Train model for loan approval prediction"""
    print("=" * 60)
    print("Training Loan Approval Model")
    print("=" * 60)

    df = load_loan_prediction_data()
    df_engineered = engineer_features_loan(df)

    feature_cols = [
        'ApplicantIncome', 'CoapplicantIncome', 'LoanAmount',
        'Loan_Amount_Term', 'Credit_History',
        'Gender_enc', 'Married_enc', 'Education_enc',
        'Self_Employed_enc', 'Property_Area_enc', 'Dependents_enc',
        'TotalIncome', 'IncomeToLoan', 'EMI', 'BalanceIncome'
    ]

    X = df_engineered[feature_cols]
    y = df_engineered['Loan_Status']

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.2, random_state=42, stratify=y
    )

    model = RandomForestClassifier(
        n_estimators=200,
        max_depth=10,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        class_weight='balanced'
    )
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)[:, 1]

    accuracy = accuracy_score(y_test, y_pred)
    auc = roc_auc_score(y_test, y_prob)
    cv_scores = cross_val_score(model, X_scaled, y, cv=5, scoring='accuracy')

    print(f"Accuracy: {accuracy:.4f}")
    print(f"AUC-ROC: {auc:.4f}")
    print(f"CV Mean Accuracy: {cv_scores.mean():.4f} (+/- {cv_scores.std():.4f})")
    print(f"\nClassification Report:\n{classification_report(y_test, y_pred)}")

    # Feature importance
    importance = dict(zip(feature_cols, model.feature_importances_))
    importance_sorted = dict(sorted(importance.items(), key=lambda x: x[1], reverse=True))
    print("Feature Importance:")
    for feat, imp in importance_sorted.items():
        print(f"  {feat}: {imp:.4f}")

    os.makedirs(MODEL_DIR, exist_ok=True)

    with open(os.path.join(MODEL_DIR, 'loan_approval_model.pkl'), 'wb') as f:
        pickle.dump(model, f)
    with open(os.path.join(MODEL_DIR, 'loan_approval_scaler.pkl'), 'wb') as f:
        pickle.dump(scaler, f)
    with open(os.path.join(MODEL_DIR, 'loan_approval_features.json'), 'w') as f:
        json.dump({'features': feature_cols, 'importance': importance_sorted}, f, indent=2)

    print(f"\nModel saved to {MODEL_DIR}")
    return model, scaler, feature_cols


def train_credit_risk_model():
    """Train model for credit risk assessment"""
    print("\n" + "=" * 60)
    print("Training Credit Risk Model")
    print("=" * 60)

    df = load_credit_risk_data()
    df_engineered = engineer_features_credit(df)

    feature_cols = [
        'person_age', 'person_income', 'person_emp_length',
        'loan_amnt', 'loan_int_rate', 'loan_percent_income',
        'cb_person_cred_hist_length',
        'home_ownership_enc', 'loan_intent_enc', 'loan_grade_enc',
        'default_on_file_enc',
        'income_to_age', 'loan_to_income', 'credit_age_ratio'
    ]

    X = df_engineered[feature_cols]
    y = df_engineered['loan_status']

    # Drop rows with any remaining NaN values
    mask = X.notna().all(axis=1)
    X = X[mask]
    y = y[mask]

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.2, random_state=42, stratify=y
    )

    model = GradientBoostingClassifier(
        n_estimators=200,
        max_depth=6,
        learning_rate=0.1,
        min_samples_split=5,
        random_state=42
    )
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)[:, 1]

    accuracy = accuracy_score(y_test, y_pred)
    auc = roc_auc_score(y_test, y_prob)
    cv_scores = cross_val_score(model, X_scaled, y, cv=5, scoring='accuracy')

    print(f"Accuracy: {accuracy:.4f}")
    print(f"AUC-ROC: {auc:.4f}")
    print(f"CV Mean Accuracy: {cv_scores.mean():.4f} (+/- {cv_scores.std():.4f})")
    print(f"\nClassification Report:\n{classification_report(y_test, y_pred)}")

    importance = dict(zip(feature_cols, model.feature_importances_))
    importance_sorted = dict(sorted(importance.items(), key=lambda x: x[1], reverse=True))
    print("Feature Importance:")
    for feat, imp in importance_sorted.items():
        print(f"  {feat}: {imp:.4f}")

    with open(os.path.join(MODEL_DIR, 'credit_risk_model.pkl'), 'wb') as f:
        pickle.dump(model, f)
    with open(os.path.join(MODEL_DIR, 'credit_risk_scaler.pkl'), 'wb') as f:
        pickle.dump(scaler, f)
    with open(os.path.join(MODEL_DIR, 'credit_risk_features.json'), 'w') as f:
        json.dump({'features': feature_cols, 'importance': importance_sorted}, f, indent=2)

    print(f"\nModel saved to {MODEL_DIR}")
    return model, scaler, feature_cols


if __name__ == '__main__':
    train_loan_approval_model()
    train_credit_risk_model()
    print("\n" + "=" * 60)
    print("ALL MODELS TRAINED SUCCESSFULLY")
    print("=" * 60)
