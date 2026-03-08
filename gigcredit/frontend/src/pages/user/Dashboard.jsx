import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { scoringAPI, loanAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { HiTrendingUp, HiCash, HiShieldCheck, HiChartBar, HiCalculator, HiBeaker } from 'react-icons/hi'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function Dashboard() {
  const { user } = useAuth()
  const [health, setHealth] = useState(null)
  const [loans, setLoans] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [healthRes, loanRes] = await Promise.all([
          scoringAPI.getFinancialHealth().catch(() => null),
          loanAPI.getHistory().catch(() => null)
        ])
        if (healthRes) setHealth(healthRes.data)
        if (loanRes) setLoans(loanRes.data)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const quickActions = [
    { to: '/loan-checker', icon: HiCalculator, label: 'Check Eligibility', color: 'from-blue-500 to-blue-600' },
    { to: '/simulator', icon: HiBeaker, label: 'What-If Simulator', color: 'from-purple-500 to-purple-600' },
    { to: '/marketplace', icon: HiCash, label: 'Loan Marketplace', color: 'from-green-500 to-green-600' },
    { to: '/trust-score', icon: HiShieldCheck, label: 'Trust Score', color: 'from-orange-500 to-orange-600' },
  ]

  // Mock chart data
  const chartData = [
    { month: 'Jan', income: 28000, expenses: 18000 },
    { month: 'Feb', income: 32000, expenses: 19000 },
    { month: 'Mar', income: 29000, expenses: 17000 },
    { month: 'Apr', income: 35000, expenses: 20000 },
    { month: 'May', income: 31000, expenses: 18500 },
    { month: 'Jun', income: 38000, expenses: 21000 },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card-gradient"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {user?.full_name}! 👋</h1>
            <p className="text-blue-100 mt-1">Here's your financial overview for today.</p>
          </div>
          <Link to="/loan-checker" className="px-6 py-2.5 bg-white/20 backdrop-blur-sm rounded-xl font-semibold hover:bg-white/30 transition-all">
            Check Score →
          </Link>
        </div>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Eligibility Score',
            value: health?.trust_score?.trust_score ? `${health.trust_score.trust_score}/100` : '—',
            icon: HiShieldCheck, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20'
          },
          {
            label: 'Monthly Income',
            value: health?.income_summary?.monthly_income ? `₹${health.income_summary.monthly_income.toLocaleString()}` : '—',
            icon: HiTrendingUp, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20'
          },
          {
            label: 'Active Loans',
            value: loans?.summary?.active_loans ?? '—',
            icon: HiCash, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20'
          },
          {
            label: 'Savings Rate',
            value: health?.income_summary?.savings_rate ? `${health.income_summary.savings_rate}%` : '—',
            icon: HiChartBar, color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20'
          },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card"
          >
            <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center mb-3`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
            <p className="text-2xl font-bold mt-1">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-bold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link key={action.to} to={action.to}
              className={`bg-gradient-to-br ${action.color} text-white p-5 rounded-2xl hover:scale-105 transition-transform`}
            >
              <action.icon className="w-8 h-8 mb-3 opacity-80" />
              <p className="font-semibold text-sm">{action.label}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Income vs Expenses Chart */}
      <div className="card">
        <h2 className="text-lg font-bold mb-4">Income vs Expenses Trend</h2>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="month" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" />
            <Tooltip
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
              formatter={(value) => [`₹${value.toLocaleString()}`]}
            />
            <Area type="monotone" dataKey="income" stroke="#3b82f6" fill="#93c5fd" fillOpacity={0.3} />
            <Area type="monotone" dataKey="expenses" stroke="#ef4444" fill="#fca5a5" fillOpacity={0.3} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Financial Stress Meter */}
      {health?.stress_meter && (
        <div className="card">
          <h2 className="text-lg font-bold mb-4">Financial Stress Meter</h2>
          <div className="flex items-center gap-6">
            <div className="relative w-32 h-32">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="8" />
                <circle cx="50" cy="50" r="40" fill="none"
                  stroke={health.stress_meter.stress_score < 30 ? '#22c55e' : health.stress_meter.stress_score < 60 ? '#f59e0b' : '#ef4444'}
                  strokeWidth="8" strokeLinecap="round"
                  strokeDasharray={`${health.stress_meter.stress_score * 2.51} 251`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold">{health.stress_meter.stress_score}</span>
                <span className="text-xs text-gray-500">{health.stress_meter.stress_level}</span>
              </div>
            </div>
            <div className="flex-1 space-y-2">
              {health.stress_meter.recommendations?.map((rec, i) => (
                <p key={i} className="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2">
                  <span className="text-primary-500 mt-0.5">•</span> {rec}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Setup prompt if no profile */}
      {!health && !loading && (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">📊</div>
          <h3 className="text-xl font-bold mb-2">Set Up Your Financial Profile</h3>
          <p className="text-gray-500 mb-6">Complete your profile to see your eligibility score and financial health.</p>
          <Link to="/loan-checker" className="btn-primary">Get Started</Link>
        </div>
      )}
    </div>
  )
}
