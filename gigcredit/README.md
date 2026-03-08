# GIGCREDIT – Smart Loan Eligibility & Risk Platform for Gig Workers

A full-stack fintech platform that uses ML-powered credit scoring and risk analysis to help gig workers access micro-loans.

## Architecture

```
gigcredit/
├── backend/              # FastAPI Python backend
│   ├── app/
│   │   ├── main.py       # FastAPI app entry point
│   │   ├── config.py     # Environment configuration
│   │   ├── models/       # Pydantic schemas
│   │   ├── routes/       # API endpoints (auth, scoring, loans, payments, bank, admin)
│   │   ├── services/     # Firebase, ML, business logic
│   │   ├── utils/        # JWT, helpers
│   │   └── ml_models/    # ML predictor & saved models
│   ├── ml_pipeline/      # Model training scripts
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/             # React + Vite SPA
│   ├── src/
│   │   ├── pages/        # User, Bank, Admin dashboards
│   │   ├── components/   # Layout, shared components
│   │   ├── services/     # API client
│   │   ├── context/      # Auth context
│   │   └── hooks/        # Custom hooks
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite 5, TailwindCSS, Framer Motion, Recharts |
| Backend | Python FastAPI, Pydantic v2 |
| Database | Firebase Firestore |
| Auth | Custom JWT + Firebase Auth |
| ML | scikit-learn (Random Forest, Gradient Boosting), SHAP |
| Payments | Razorpay (test/simulation mode) |
| Deployment | Docker, Nginx |

## User Roles

- **Gig Worker** – Apply for loans, check eligibility, view trust score, manage financials
- **Bank/Lender** – Review applications, analyze borrower risk, approve/reject loans
- **Admin** – Platform analytics, user management, fraud monitoring

## Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- Firebase project with Firestore enabled

### Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Linux/Mac
pip install -r requirements.txt
```

**Train ML models** (optional – heuristic fallbacks work without trained models):
```bash
python ml_pipeline/train_model.py
```

**Start server:**
```bash
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Docker

```bash
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000/api
- API Docs: http://localhost:8000/docs

## Environment Variables

Create `backend/.env`:

```env
FIREBASE_CREDENTIALS_PATH=path/to/firebase-adminsdk.json
JWT_SECRET_KEY=your-secret-key
JWT_ALGORITHM=HS256
JWT_EXPIRY_HOURS=24
RAZORPAY_KEY_ID=rzp_test_xxx
RAZORPAY_KEY_SECRET=xxx
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
ML_MODELS_DIR=app/ml_models/saved
```

## API Endpoints

### Auth
- `POST /api/auth/register` – Register user
- `POST /api/auth/login` – Login, returns JWT
- `GET /api/auth/me` – Current user profile

### Scoring
- `POST /api/scoring/calculate-score` – ML-powered eligibility score
- `POST /api/scoring/simulate-score` – What-If scenario simulation
- `GET /api/scoring/financial-health` – Financial health report
- `GET /api/scoring/trust-score` – Gig worker trust score

### Loans
- `GET /api/loans/products` – Available loan products
- `POST /api/loans/apply` – Apply for a loan
- `GET /api/loans/applications` – User's applications
- `GET /api/loans/my-loans` – Active loans

### Payments
- `POST /api/payments/pay-emi` – Pay EMI installment
- `GET /api/payments/history/{loan_id}` – Payment history

### Bank (Bank role)
- `GET /api/bank/dashboard` – Bank overview
- `GET /api/bank/applications` – Enriched application list
- `POST /api/bank/review-application` – Approve/reject
- `GET /api/bank/risk-analysis/{user_id}` – Borrower risk report

### Admin (Admin role)
- `GET /api/admin/dashboard` – Platform statistics
- `GET /api/admin/users` – All users
- `POST /api/admin/users/manage` – Activate/deactivate/flag users
- `GET /api/admin/fraud-monitoring` – Suspicious pattern detection

## ML Pipeline

Two models trained on Kaggle datasets:

1. **Loan Approval Prediction** (Random Forest) – Uses Loan Prediction dataset
2. **Credit Risk Assessment** (Gradient Boosting) – Uses Credit Risk dataset

SHAP explainability provides factor-level breakdown of decisions.

## Demo Accounts

After starting the platform, register with these roles:
- **Gig Worker**: role = `gig_worker`
- **Bank**: role = `bank`
- **Admin**: role = `admin`

Phone verification demo OTP: `123456`

## License

MIT
