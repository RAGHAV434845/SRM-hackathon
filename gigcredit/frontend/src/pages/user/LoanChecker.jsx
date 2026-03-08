import { useState } from 'react'
import { motion } from 'framer-motion'
import { scoringAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'

const GIG_PLATFORMS = ['Swiggy', 'Zomato', 'Uber', 'Ola', 'Dunzo', 'Urban Company', 'Freelancer', 'Other']

export default function LoanChecker() {
  const [form, setForm] = useState({
    monthly_income: 25000, monthly_expenses: 15000, savings: 50000,
    existing_emi: 0, digital_payment_percentage: 70, gig_platform: 'Swiggy',
    gig_experience_months: 18, credit_history: 1, credit_history_length: 3,
    dependents: 1, age: 28, married: 0, education: 1, property_area: 2,
    home_ownership: 0, loan_intent: 3, default_on_file: 0,
    loan_amount_requested: 50000, loan_term: 360, interest_rate: 12.0
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await scoringAPI.calculateScore(form)
      setResult(res.data)
      toast.success('Score calculated!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error calculating score')
    } finally {
      setLoading(false)
    }
  }

  const updateField = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const scoreColor = (score) => {
    if (score >= 75) return 'text-green-500'
    if (score >= 50) return 'text-yellow-500'
    if (score >= 30) return 'text-orange-500'
    return 'text-red-500'
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold mb-1">Loan Eligibility Checker</h1>
        <p className="text-gray-500">Enter your financial details to check your loan eligibility using our AI model.</p>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Form */}
        <div className="card">
          <h2 className="text-lg font-bold mb-4">Your Financial Profile</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Monthly Income (₹)</label>
                <input type="number" className="input-field" value={form.monthly_income}
                  onChange={(e) => updateField('monthly_income', Number(e.target.value))} />
              </div>
              <div>
                <label className="label">Monthly Expenses (₹)</label>
                <input type="number" className="input-field" value={form.monthly_expenses}
                  onChange={(e) => updateField('monthly_expenses', Number(e.target.value))} />
              </div>
              <div>
                <label className="label">Total Savings (₹)</label>
                <input type="number" className="input-field" value={form.savings}
                  onChange={(e) => updateField('savings', Number(e.target.value))} />
              </div>
              <div>
                <label className="label">Existing EMI (₹)</label>
                <input type="number" className="input-field" value={form.existing_emi}
                  onChange={(e) => updateField('existing_emi', Number(e.target.value))} />
              </div>
              <div>
                <label className="label">Digital Payments (%)</label>
                <input type="range" min="0" max="100" value={form.digital_payment_percentage}
                  onChange={(e) => updateField('digital_payment_percentage', Number(e.target.value))}
                  className="w-full accent-primary-600" />
                <span className="text-sm text-gray-500">{form.digital_payment_percentage}%</span>
              </div>
              <div>
                <label className="label">Gig Platform</label>
                <select className="input-field" value={form.gig_platform}
                  onChange={(e) => updateField('gig_platform', e.target.value)}>
                  {GIG_PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Gig Experience (months)</label>
                <input type="number" className="input-field" value={form.gig_experience_months}
                  onChange={(e) => updateField('gig_experience_months', Number(e.target.value))} />
              </div>
              <div>
                <label className="label">Age</label>
                <input type="number" className="input-field" value={form.age}
                  onChange={(e) => updateField('age', Number(e.target.value))} />
              </div>
              <div>
                <label className="label">Dependents</label>
                <input type="number" className="input-field" value={form.dependents}
                  onChange={(e) => updateField('dependents', Number(e.target.value))} />
              </div>
              <div>
                <label className="label">Loan Amount Needed (₹)</label>
                <input type="number" className="input-field" value={form.loan_amount_requested}
                  onChange={(e) => updateField('loan_amount_requested', Number(e.target.value))} />
              </div>
              <div>
                <label className="label">Credit History</label>
                <select className="input-field" value={form.credit_history}
                  onChange={(e) => updateField('credit_history', Number(e.target.value))}>
                  <option value={1}>Good</option>
                  <option value={0}>No History</option>
                </select>
              </div>
              <div>
                <label className="label">Previous Default</label>
                <select className="input-field" value={form.default_on_file}
                  onChange={(e) => updateField('default_on_file', Number(e.target.value))}>
                  <option value={0}>No</option>
                  <option value={1}>Yes</option>
                </select>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
              {loading ? 'Analyzing...' : 'Calculate Eligibility Score'}
            </button>
          </form>
        </div>

        {/* Results */}
        <div className="space-y-4">
          {result ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
              {/* Score Ring */}
              <div className="card text-center">
                <h2 className="text-lg font-bold mb-4">Your Eligibility Score</h2>
                <div className="relative w-40 h-40 mx-auto mb-4">
                  <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="#e5e7eb" strokeWidth="6" />
                    <circle cx="50" cy="50" r="42" fill="none"
                      stroke={result.eligibility_score >= 75 ? '#22c55e' : result.eligibility_score >= 50 ? '#f59e0b' : '#ef4444'}
                      strokeWidth="6" strokeLinecap="round"
                      strokeDasharray={`${result.eligibility_score * 2.64} 264`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-3xl font-extrabold ${scoreColor(result.eligibility_score)}`}>
                      {result.eligibility_score}
                    </span>
                    <span className="text-xs text-gray-500">out of 100</span>
                  </div>
                </div>

                <div className="flex justify-center gap-4 text-sm mb-4">
                  <div className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <span className="text-blue-600 font-bold">{result.loan_approval_probability}%</span>
                    <span className="text-gray-500 ml-1">Approval</span>
                  </div>
                  <div className={`px-3 py-1.5 rounded-lg ${
                    result.risk_level === 'LOW' ? 'bg-green-50 dark:bg-green-900/20' :
                    result.risk_level === 'MEDIUM' ? 'bg-yellow-50 dark:bg-yellow-900/20' : 'bg-red-50 dark:bg-red-900/20'
                  }`}>
                    <span className={`font-bold ${
                      result.risk_level === 'LOW' ? 'text-green-600' :
                      result.risk_level === 'MEDIUM' ? 'text-yellow-600' : 'text-red-600'
                    }`}>{result.risk_level}</span>
                    <span className="text-gray-500 ml-1">Risk</span>
                  </div>
                </div>

                {result.trust_score && (
                  <p className="text-sm text-gray-500">
                    Trust Grade: <span className="font-bold text-primary-600">{result.trust_grade}</span> ({result.trust_score}/100)
                  </p>
                )}
              </div>

              {/* Score Breakdown */}
              <div className="card">
                <h3 className="font-bold mb-3">Score Breakdown</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={Object.entries(result.score_breakdown || {}).map(([key, val]) => ({
                    name: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                    value: val
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* SHAP Explanations */}
              <div className="grid grid-cols-2 gap-4">
                <div className="card">
                  <h3 className="font-bold text-green-600 mb-3">✅ Positive Factors</h3>
                  {result.positive_factors?.length > 0 ? (
                    <ul className="space-y-2">
                      {result.positive_factors.map((f, i) => (
                        <li key={i} className="text-sm flex justify-between">
                          <span>{f.factor}</span>
                          <span className="text-green-600 font-medium">+{f.impact}%</span>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="text-sm text-gray-400">No strong positives detected</p>}
                </div>
                <div className="card">
                  <h3 className="font-bold text-red-600 mb-3">⚠️ Negative Factors</h3>
                  {result.negative_factors?.length > 0 ? (
                    <ul className="space-y-2">
                      {result.negative_factors.map((f, i) => (
                        <li key={i} className="text-sm flex justify-between">
                          <span>{f.factor}</span>
                          <span className="text-red-600 font-medium">-{f.impact}%</span>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="text-sm text-gray-400">No negatives — great profile!</p>}
                </div>
              </div>

              {/* Recommendations */}
              <div className="card">
                <h3 className="font-bold mb-3">💡 Recommendations</h3>
                <ul className="space-y-2">
                  {result.recommendations?.map((rec, i) => (
                    <li key={i} className="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2">
                      <span className="text-primary-500 mt-0.5">→</span> {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ) : (
            <div className="card text-center py-16">
              <div className="text-6xl mb-4">🎯</div>
              <h3 className="text-lg font-bold mb-2">Enter Your Details</h3>
              <p className="text-gray-500 text-sm">Fill in the form to get your AI-powered eligibility score with detailed SHAP explanations.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
