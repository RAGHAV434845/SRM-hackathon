import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { scoringAPI } from '../../services/api'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, RadialBarChart, RadialBar } from 'recharts'

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6']

export default function FinancialHealth() {
  const [health, setHealth] = useState(null)
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [hRes, pRes] = await Promise.all([
          scoringAPI.getFinancialHealth().catch(() => null),
          scoringAPI.getImprovementPlan().catch(() => null)
        ])
        if (hRes) setHealth(hRes.data)
        if (pRes) setPlan(pRes.data)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full"></div></div>
  }

  if (!health) {
    return (
      <div className="card text-center py-16">
        <h2 className="text-xl font-bold mb-2">No Financial Data Yet</h2>
        <p className="text-gray-500">Complete the Loan Eligibility Checker first to generate your financial health report.</p>
      </div>
    )
  }

  const incomeData = [
    { name: 'Expenses', value: health.income_summary.monthly_expenses },
    { name: 'Savings', value: health.income_summary.monthly_savings },
    { name: 'EMI', value: health.stress_meter?.breakdown?.emi_burden || 0 }
  ].filter(d => d.value > 0)

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">Financial Health Dashboard</h1>
        <p className="text-gray-500">Complete overview of your financial wellness.</p>
      </motion.div>

      {/* Top Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Monthly Income', value: `₹${health.income_summary.monthly_income.toLocaleString()}`, color: 'text-green-600' },
          { label: 'Monthly Expenses', value: `₹${health.income_summary.monthly_expenses.toLocaleString()}`, color: 'text-red-600' },
          { label: 'Savings Rate', value: `${health.income_summary.savings_rate}%`, color: 'text-blue-600' },
          { label: 'Total Savings', value: `₹${health.income_summary.total_savings.toLocaleString()}`, color: 'text-purple-600' },
        ].map((stat) => (
          <div key={stat.label} className="card">
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Income Breakdown */}
        <div className="card">
          <h2 className="font-bold mb-4">Income Allocation</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={incomeData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}>
                {incomeData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Stress Meter */}
        <div className="card">
          <h2 className="font-bold mb-4">Financial Stress Meter</h2>
          <div className="flex items-center gap-8">
            <div className="relative w-36 h-36">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle cx="50" cy="50" r="42" fill="none" stroke="#e5e7eb" strokeWidth="6" />
                <circle cx="50" cy="50" r="42" fill="none"
                  stroke={health.stress_meter.stress_score < 30 ? '#22c55e' : health.stress_meter.stress_score < 60 ? '#f59e0b' : '#ef4444'}
                  strokeWidth="6" strokeLinecap="round"
                  strokeDasharray={`${health.stress_meter.stress_score * 2.64} 264`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-extrabold">{health.stress_meter.stress_score}</span>
                <span className="text-xs text-gray-500">{health.stress_meter.stress_level}</span>
              </div>
            </div>
            <div className="flex-1 space-y-3 text-sm">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-gray-500">Expense Burden</span>
                  <span className="font-medium">{health.stress_meter.breakdown.expense_burden}%</span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full">
                  <div className="h-2 bg-orange-500 rounded-full" style={{ width: `${Math.min(100, health.stress_meter.breakdown.expense_burden)}%` }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-gray-500">EMI Burden</span>
                  <span className="font-medium">{health.stress_meter.breakdown.emi_burden}%</span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full">
                  <div className="h-2 bg-red-500 rounded-full" style={{ width: `${Math.min(100, health.stress_meter.breakdown.emi_burden)}%` }}></div>
                </div>
              </div>
              <p className="text-gray-500">Savings coverage: {health.stress_meter.breakdown.savings_coverage_months} months</p>
            </div>
          </div>
        </div>
      </div>

      {/* Trust Score */}
      {health.trust_score && (
        <div className="card">
          <h2 className="font-bold mb-4">Trust Score Breakdown</h2>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="text-4xl font-extrabold text-primary-600">{health.trust_score.trust_score}</div>
              <div className="text-lg font-bold text-primary-400 mt-1">Grade: {health.trust_score.grade}</div>
            </div>
            <div className="flex-1 grid grid-cols-2 gap-3 text-sm">
              {Object.entries(health.trust_score.factors || {}).map(([key, val]) => (
                <div key={key} className="flex justify-between">
                  <span className="text-gray-500 capitalize">{key.replace(/_/g, ' ')}</span>
                  <span className="font-medium">{typeof val === 'number' ? val.toFixed(1) : val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 90-Day Plan */}
      {plan && (
        <div className="card">
          <h2 className="font-bold mb-4">📋 {plan.title}</h2>
          <div className="space-y-6">
            {plan.phases?.map((phase, pi) => (
              <div key={pi}>
                <h3 className="font-semibold text-primary-600 mb-3">{phase.phase}</h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3">
                  {phase.weeks?.map((week) => (
                    <div key={week.week} className="p-3 bg-gray-50 dark:bg-dark-900 rounded-xl text-sm">
                      <p className="font-medium mb-2">Week {week.week}</p>
                      <ul className="space-y-1">
                        {week.tasks.map((task, ti) => (
                          <li key={ti} className="text-gray-600 dark:text-gray-400 flex gap-1">
                            <span>•</span><span>{task}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
