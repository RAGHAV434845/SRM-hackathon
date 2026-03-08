import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { adminAPI } from '../../services/api'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { FiUsers, FiDollarSign, FiActivity, FiTrendingUp } from 'react-icons/fi'

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6']

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      adminAPI.getDashboard().catch(() => ({ data: {} })),
      adminAPI.getAnalytics().catch(() => ({ data: {} }))
    ]).then(([d, a]) => {
      setData(d.data)
      setAnalytics(a.data)
      setLoading(false)
    })
  }, [])

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full"></div></div>

  const stats = [
    { label: 'Total Users', value: data?.total_users || 0, icon: FiUsers, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Active Loans', value: data?.active_loans || 0, icon: FiActivity, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
    { label: 'Total Disbursed', value: `₹${((data?.total_disbursed || 0) / 100000).toFixed(1)}L`, icon: FiDollarSign, color: 'text-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
    { label: 'Default Rate', value: `${(data?.default_rate || 0).toFixed(1)}%`, icon: FiTrendingUp, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20' }
  ]

  const loanDist = (analytics?.loan_distribution || []).map(l => ({ name: l.product || l.name, value: l.count }))
  const signupTrend = (analytics?.daily_signups || []).map(d => ({ date: d.date, users: d.count }))

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-gray-500">Platform-wide analytics and monitoring.</p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className="card">
            <div className={`w-10 h-10 ${s.bg} rounded-lg flex items-center justify-center mb-3`}>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-xs text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-bold mb-4">User Signups</h2>
          {signupTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={signupTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="users" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          ) : <p className="text-center text-gray-400 py-12">No signup data yet</p>}
        </div>

        <div className="card">
          <h2 className="font-bold mb-4">Loan Product Distribution</h2>
          {loanDist.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={loanDist} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {loanDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-center text-gray-400 py-12">No loan data yet</p>}
        </div>
      </div>

      {(data?.recent_activity || []).length > 0 && (
        <div className="card">
          <h2 className="font-bold mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {data.recent_activity.slice(0, 10).map((act, i) => (
              <div key={i} className="flex items-center gap-3 text-sm border-b dark:border-gray-700 last:border-0 pb-2">
                <div className={`w-2 h-2 rounded-full ${
                  act.type === 'signup' ? 'bg-blue-500' : act.type === 'loan' ? 'bg-green-500' : 'bg-yellow-500'
                }`} />
                <span className="flex-1">{act.message || act.description}</span>
                <span className="text-gray-400 text-xs">{act.time || ''}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
