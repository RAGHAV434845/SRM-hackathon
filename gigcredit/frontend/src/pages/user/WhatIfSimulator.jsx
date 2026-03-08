import { useState } from 'react'
import { motion } from 'framer-motion'
import { scoringAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

export default function WhatIfSimulator() {
  const [base, setBase] = useState({
    monthly_income: 25000, monthly_expenses: 15000, savings: 50000,
    existing_emi: 0, digital_payment_percentage: 70, gig_platform: 'Swiggy',
    gig_experience_months: 18, credit_history: 1, credit_history_length: 3,
    dependents: 1, age: 28, married: 0, education: 1, property_area: 2,
    home_ownership: 0, loan_intent: 3, default_on_file: 0,
    loan_amount_requested: 50000, loan_term: 360, interest_rate: 12.0
  })
  const [changes, setChanges] = useState({})
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const scenarios = [
    { label: 'Increase Income by 20%', change: { monthly_income: Math.round(base.monthly_income * 1.2) } },
    { label: 'Double Savings', change: { savings: base.savings * 2 } },
    { label: 'Reduce Loan Amount 50%', change: { loan_amount_requested: base.loan_amount_requested * 0.5 } },
    { label: 'Maximize Digital Payments', change: { digital_payment_percentage: 95 } },
    { label: 'Remove Existing EMI', change: { existing_emi: 0 } },
    { label: 'Add 6 Months Experience', change: { gig_experience_months: base.gig_experience_months + 6 } },
  ]

  const simulate = async (simChanges) => {
    setLoading(true)
    try {
      const res = await scoringAPI.simulateScore({
        base_profile: base,
        simulated_changes: simChanges || changes
      })
      setResult(res.data)
      toast.success('Simulation complete!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Simulation failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">What-If Financial Simulator</h1>
        <p className="text-gray-500">See how changes to your finances affect your loan eligibility.</p>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          {/* Quick Scenarios */}
          <div className="card">
            <h2 className="font-bold mb-4">Quick Scenarios</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {scenarios.map((scenario, i) => (
                <button
                  key={i}
                  onClick={() => { setChanges(scenario.change); simulate(scenario.change) }}
                  className="p-3 text-left text-sm rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all"
                >
                  <span className="font-medium">{scenario.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Changes */}
          <div className="card">
            <h2 className="font-bold mb-4">Custom Simulation</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">New Income (₹)</label>
                <input type="number" className="input-field"
                  placeholder={base.monthly_income}
                  onChange={(e) => setChanges({ ...changes, monthly_income: Number(e.target.value) })} />
              </div>
              <div>
                <label className="label">New Savings (₹)</label>
                <input type="number" className="input-field"
                  placeholder={base.savings}
                  onChange={(e) => setChanges({ ...changes, savings: Number(e.target.value) })} />
              </div>
              <div>
                <label className="label">New Loan Amount (₹)</label>
                <input type="number" className="input-field"
                  placeholder={base.loan_amount_requested}
                  onChange={(e) => setChanges({ ...changes, loan_amount_requested: Number(e.target.value) })} />
              </div>
              <div>
                <label className="label">Digital Pay %</label>
                <input type="number" className="input-field" min="0" max="100"
                  placeholder={base.digital_payment_percentage}
                  onChange={(e) => setChanges({ ...changes, digital_payment_percentage: Number(e.target.value) })} />
              </div>
            </div>
            <button
              onClick={() => simulate()}
              disabled={loading}
              className="btn-primary w-full mt-4 disabled:opacity-50"
            >
              {loading ? 'Simulating...' : 'Run Simulation'}
            </button>
          </div>
        </div>

        {/* Results */}
        <div>
          {result ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4">
              <div className="card text-center">
                <h2 className="font-bold text-lg mb-6">Simulation Result</h2>
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div>
                    <p className="text-sm text-gray-500">Current Score</p>
                    <p className="text-3xl font-extrabold">{result.base_score}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Change</p>
                    <p className={`text-3xl font-extrabold ${result.score_change > 0 ? 'text-green-500' : result.score_change < 0 ? 'text-red-500' : 'text-gray-500'}`}>
                      {result.score_change > 0 ? '+' : ''}{result.score_change}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">New Score</p>
                    <p className="text-3xl font-extrabold text-primary-600">{result.simulated_score}</p>
                  </div>
                </div>

                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={[
                    { name: 'Current', score: result.base_score, fill: '#94a3b8' },
                    { name: 'Simulated', score: result.simulated_score, fill: '#3b82f6' },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Bar dataKey="score" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="card">
                <h3 className="font-bold mb-3">Impact Details</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Approval Probability</p>
                    <p className="font-bold">{result.base_approval_prob}% → {result.simulated_approval_prob}%</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Risk Level</p>
                    <p className="font-bold">{result.base_risk} → {result.simulated_risk}</p>
                  </div>
                </div>
              </div>

              {result.improvements?.length > 0 && (
                <div className="card">
                  <h3 className="font-bold mb-3">Changes Applied</h3>
                  {result.improvements.map((imp, i) => (
                    <div key={i} className="flex justify-between py-2 border-b last:border-b-0 text-sm">
                      <span className="text-gray-600">{imp.factor.replace(/_/g, ' ')}</span>
                      <span className={imp.impact === 'positive' ? 'text-green-600' : 'text-red-600'}>
                        {imp.from} → {imp.to}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <div className="card text-center py-20">
              <div className="text-6xl mb-4">🔮</div>
              <h3 className="text-lg font-bold mb-2">Run a Simulation</h3>
              <p className="text-sm text-gray-500">Click a quick scenario or customize your own to see how it affects your score.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
