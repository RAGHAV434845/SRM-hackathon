# Firestore Schema

## Collections

### users
| Field | Type | Description |
|-------|------|-------------|
| id | string | Auto-generated document ID |
| name | string | Full name |
| email | string | Email address |
| password_hash | string | Hashed password |
| role | string | `gig_worker`, `bank`, `admin` |
| phone | string | Phone number |
| platform | string | Gig platform name |
| monthly_income | number | Declared monthly income |
| phone_verified | boolean | Phone verification status |
| aadhaar_verified | boolean | Aadhaar verification status |
| kyc_complete | boolean | KYC completion status |
| status | string | `active`, `inactive`, `flagged` |
| created_at | string | ISO timestamp |

### financialProfiles
| Field | Type | Description |
|-------|------|-------------|
| user_id | string | Reference to users |
| monthly_income | number | Monthly income |
| monthly_expenses | number | Monthly expenses |
| existing_emis | number | Existing EMI payments |
| savings | number | Total savings |
| credit_score | number | Credit score (300-900) |
| platform | string | Primary gig platform |
| months_active | number | Months on platform |
| average_rating | number | Platform rating |
| digital_payment_percentage | number | % via digital payments |
| dependents | number | Number of dependents |
| education | string | Education level |
| home_ownership | string | Rent/Own/Mortgage |
| loan_purpose | string | Reason for loan |
| requested_amount | number | Loan amount requested |

### loanApplications
| Field | Type | Description |
|-------|------|-------------|
| id | string | Auto-generated |
| user_id | string | Applicant user ID |
| product_id | string | Loan product ID |
| amount | number | Requested amount |
| status | string | `pending`, `approved`, `rejected`, `manual_review` |
| eligibility_score | number | ML-computed score (0-100) |
| risk_level | string | `low`, `medium`, `high` |
| created_at | string | ISO timestamp |

### loans
| Field | Type | Description |
|-------|------|-------------|
| id | string | Loan ID (GIGLN-xxxx) |
| user_id | string | Borrower |
| application_id | string | Source application |
| amount | number | Approved amount |
| interest_rate | number | Annual interest rate |
| tenure_months | number | Loan tenure |
| emi_amount | number | Monthly EMI |
| status | string | `active`, `closed`, `defaulted` |
| emi_schedule | array | EMI installment schedule |
| disbursed_at | string | Disbursement date |

### emiPayments
| Field | Type | Description |
|-------|------|-------------|
| loan_id | string | Reference to loan |
| user_id | string | Payer |
| emi_number | number | Installment number |
| amount | number | Payment amount |
| payment_id | string | Razorpay payment ID |
| status | string | `paid`, `pending`, `overdue` |
| paid_at | string | Payment timestamp |

### loanProducts
| Field | Type | Description |
|-------|------|-------------|
| name | string | Product name |
| min_amount | number | Minimum loan amount |
| max_amount | number | Maximum loan amount |
| interest_rate | number | Annual rate |
| max_tenure | number | Max tenure months |
| min_score | number | Minimum eligibility score |
| features | array | Product feature list |

### trustScores
| Field | Type | Description |
|-------|------|-------------|
| user_id | string | User reference |
| trust_score | number | Score 0-100 |
| grade | string | A+ to F |
| factors | map | Factor breakdown |

### creditHistory
| Field | Type | Description |
|-------|------|-------------|
| user_id | string | User reference |
| credit_score | number | Score 300-900 |
| defaults | number | Number of defaults |
| history_length | number | Credit history years |

### riskFlags
| Field | Type | Description |
|-------|------|-------------|
| user_id | string | Flagged user |
| flag_type | string | Type of flag |
| severity | string | `low`, `medium`, `high`, `critical` |
| notes | string | Description |
| flagged_by | string | Bank/admin user ID |
| created_at | string | Timestamp |

### banks
| Field | Type | Description |
|-------|------|-------------|
| name | string | Bank/lender name |
| license_number | string | License ID |
| user_id | string | Associated user account |
| status | string | `active`, `inactive` |

### notifications
| Field | Type | Description |
|-------|------|-------------|
| user_id | string | Recipient |
| type | string | Notification type |
| message | string | Content |
| read | boolean | Read status |
| created_at | string | Timestamp |
