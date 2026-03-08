# 🏦 GIGCREDIT – Smart Loan Eligibility & Risk Platform for Gig Workers

> **SRM Hackathon Project** – An AI-powered fintech platform that brings fair credit scoring to India's gig economy workers using Machine Learning, SHAP explainability, and real-time risk assessment.

![Python](https://img.shields.io/badge/Python-3.11+-3776AB?logo=python&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104+-009688?logo=fastapi&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Firestore-FFCA28?logo=firebase&logoColor=black)
![scikit-learn](https://img.shields.io/badge/scikit--learn-ML-F7931E?logo=scikit-learn&logoColor=white)

---

## 📌 Problem Statement

Over **15 million gig workers** in India lack access to formal credit systems. Traditional banks reject them due to:
- No fixed salary slips or employment letters
- Irregular income patterns
- Absence of conventional credit history

**GIGCREDIT** bridges this gap with AI-driven alternative credit scoring tailored for gig workers.

---

## 🚀 Key Features

### For Gig Workers
- **AI Loan Eligibility Checker** – ML-powered scoring with SHAP explanations showing *why* you were approved/rejected
- **What-If Simulator** – Simulate how changing income, savings, or loan amount affects your score
- **Trust Score System** – Build a verifiable digital credit identity (A+ to F grade)
- **Financial Health Dashboard** – Real-time stress meter, income analysis, savings tracking
- **Loan Marketplace** – Browse and apply for micro-loan products
- **EMI Management** – Track payments, pay EMIs with Razorpay integration

### For Banks / Lenders
- **Application Review Portal** – View enriched borrower profiles with risk scores
- **Risk Analysis Dashboard** – Cross-bank default detection, income stability metrics
- **Approve/Reject with Notes** – Manual review workflow for borderline cases

### For Admins
- **Platform Analytics** – Real-time stats on users, loans, approvals
- **User Management** – Activate, deactivate, or flag accounts
- **Fraud Monitoring** – Suspicious pattern detection and risk flags

---

## 🧠 ML Models

| Model | Algorithm | Accuracy | AUC-ROC | Dataset |
|-------|-----------|----------|---------|---------|
| Loan Approval | Random Forest (200 trees) | 88.6% | 87.1% | Loan Prediction Dataset (614 records) |
| Credit Risk | Gradient Boosting (200 estimators) | 94.0% | 95.4% | Credit Risk Dataset (32K records) |

### Feature Engineering
- **Loan Model**: TotalIncome, IncomeToLoan ratio, EMI, BalanceIncome, encoded categoricals
- **Credit Model**: income_to_age, loan_to_income, credit_age_ratio, encoded ownership/intent/grade

### Explainability
SHAP (TreeExplainer) provides per-prediction factor breakdowns:
- ✅ **Positive factors**: Credit History (+8.8%), Loan Amount (+4%), Income-to-Loan Ratio (+3.1%)
- ⚠️ **Negative factors**: Education Level (-2.5%), Self Employment (-1.2%)

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, Vite 5, TailwindCSS, Framer Motion, Recharts |
| **Backend** | Python FastAPI, Pydantic v2, Uvicorn |
| **Database** | Firebase Firestore (NoSQL) |
| **Authentication** | Custom JWT (HS256) + Phone/Aadhaar verification |
| **ML/AI** | scikit-learn, SHAP, Pandas, NumPy |
| **Payments** | Razorpay (test mode) |
| **Deployment** | Docker, Docker Compose, Nginx |

---

## 📁 Project Structure

```
├── gigcredit/
│   ├── backend/                    # FastAPI Python backend
│   │   ├── app/
│   │   │   ├── main.py             # App entry point + lifespan
│   │   │   ├── config.py           # Environment configuration
│   │   │   ├── models/schemas.py   # Pydantic request/response models
│   │   │   ├── routes/             # API endpoints
│   │   │   │   ├── auth.py         # Register, login, profile
│   │   │   │   ├── scoring.py      # ML scoring, simulation, trust
│   │   │   │   ├── loans.py        # Loan application & management
│   │   │   │   ├── payments.py     # EMI payments (Razorpay)
│   │   │   │   ├── bank.py         # Bank review portal
│   │   │   │   └── admin.py        # Admin dashboard
│   │   │   ├── services/           # Firebase Firestore operations
│   │   │   ├── utils/              # JWT handler, helpers
│   │   │   └── ml_models/
│   │   │       ├── predictor.py    # Model loading & inference
│   │   │       └── saved/          # Trained model artifacts
│   │   ├── ml_pipeline/
│   │   │   ├── train_model.py      # Model training script
│   │   │   ├── feature_engineering.py  # Feature transforms
│   │   │   └── shap_explainer.py   # SHAP explanations + eligibility
│   │   ├── requirements.txt
│   │   └── Dockerfile
│   ├── frontend/                   # React SPA
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   │   ├── user/           # Dashboard, LoanChecker, WhatIfSimulator...
│   │   │   │   ├── bank/           # BankDashboard, Applications, RiskAnalysis
│   │   │   │   ├── admin/          # AdminDashboard, FraudMonitoring
│   │   │   │   └── auth/           # Login, Signup
│   │   │   ├── context/AuthContext.jsx
│   │   │   ├── services/api.js     # Axios API client
│   │   │   └── components/         # Navbar, Sidebar
│   │   ├── package.json
│   │   └── Dockerfile
│   ├── firebase/
│   │   ├── firestore.rules
│   │   └── schema.md
│   └── docker-compose.yml
├── credit_risk_dataset.csv         # Training data (32K records)
├── train_u6lujuX_CVtuZ9i.csv      # Loan prediction training data
└── test_Y3wMUE5_7gLdaTN.csv       # Loan prediction test data
```

---

## ⚡ Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- Firebase project with Firestore enabled

### 1. Clone the Repository
```bash
git clone https://github.com/RAGHAV434845/SRM-hackathon.git
cd SRM-hackathon
```

### 2. Backend Setup
```bash
cd gigcredit/backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Linux/Mac
pip install -r requirements.txt
```

### 3. Configure Environment
Create `gigcredit/backend/.env`:
```env
FIREBASE_CREDENTIALS_PATH=path/to/firebase-adminsdk.json
JWT_SECRET_KEY=your-secret-key
RAZORPAY_KEY_ID=rzp_test_xxx
RAZORPAY_KEY_SECRET=xxx
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

### 4. Train ML Models
```bash
python ml_pipeline/train_model.py
```

### 5. Start Backend
```bash
uvicorn app.main:app --reload --port 8000
```

### 6. Frontend Setup (new terminal)
```bash
cd gigcredit/frontend
npm install
npm run dev
```

### 7. Open the App
- **Frontend**: http://localhost:5173
- **API Docs**: http://localhost:8000/docs

### Docker Alternative
```bash
cd gigcredit
docker-compose up --build
```
- Frontend: http://localhost:3000 | Backend: http://localhost:8000

---

## 🔌 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | ❌ |
| POST | `/api/auth/login` | Login, returns JWT | ❌ |
| GET | `/api/auth/me` | Current user profile | ✅ |
| POST | `/api/scoring/calculate-score` | ML eligibility score + SHAP | ✅ |
| POST | `/api/scoring/simulate-score` | What-If simulation | ✅ |
| GET | `/api/scoring/financial-health` | Financial health report | ✅ |
| GET | `/api/scoring/trust-score` | Trust score & grade | ✅ |
| GET | `/api/loans/products` | Loan products list | ✅ |
| POST | `/api/loans/apply` | Apply for loan | ✅ |
| GET | `/api/loans/my-loans` | User's active loans | ✅ |
| POST | `/api/payments/pay-emi` | Pay EMI installment | ✅ |
| GET | `/api/bank/applications` | All applications (Bank) | 🏦 |
| POST | `/api/bank/review-application` | Approve/reject (Bank) | 🏦 |
| GET | `/api/admin/dashboard` | Platform analytics (Admin) | 👑 |
| GET | `/api/admin/fraud-monitoring` | Fraud detection (Admin) | 👑 |

---

## 🎯 How Scoring Works

```
User Financial Profile
        │
        ▼
┌──────────────────┐     ┌──────────────────┐
│  Loan Approval   │     │  Credit Risk     │
│  Model (RF)      │     │  Model (GB)      │
│  → 65% approval  │     │  → 12% default   │
└──────────────────┘     └──────────────────┘
        │                         │
        ▼                         ▼
┌─────────────────────────────────────────┐
│  Eligibility Score Engine               │
│  Blended = 85% approval + 15% (1-risk) │
│  + Income Stability + Digital Bonus     │
│  + Credit History + Savings Bonus       │
│  → Final Score: 72.3 / 100             │
└─────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────┐
│  SHAP Explainer                         │
│  ✅ Credit History: +8.8%              │
│  ✅ Income-to-Loan Ratio: +3.1%       │
│  ⚠️ Self Employment: -1.2%            │
└─────────────────────────────────────────┘
```

---

## 🧪 Demo

Register with different roles to explore all features:

| Role | Registration | Features |
|------|-------------|----------|
| **Gig Worker** | role = `gig_worker` | Loan checker, simulator, EMI payments |
| **Bank** | role = `bank` | Application review, risk analysis |
| **Admin** | role = `admin` | Analytics, user management, fraud monitoring |

📱 Phone verification demo OTP: `123456`

---

## 👥 Team

Built for **SRM Hackathon** by Team GIGCREDIT.

---

## 📄 License

MIT License – see [LICENSE](LICENSE) for details.
