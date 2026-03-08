import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { bankAPI } from '../../services/api'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { FiFileText, FiCheckCircle, FiAlertTriangle, FiDollarSign } from 'react-icons/fi'

const COLORS = ['#3b82f6', '#22c55e', '#ef4444', '#f59e0b']

export default function BankDashboard() {
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    bankAPI.getDashboard().then(res => {
      setDashboard(res.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full"></div></div>

  const stats = [
    { label: 'Total Applications', value: dashboard?.total_applications || 0, icon: FiFileText, color: 'text-blue-500' },
    { label: 'Approved', value: dashboard?.approved || 0, icon: FiCheckCircle, color: 'text-green-500' },
    { label: 'High Risk Flags', value: dashboard?.risk_flags || 0, icon: FiAlertTriangle, color: 'text-red-500' },
    { label: 'Total Disbursed', value: `₹${((dashboard?.total_disbursed || 0) / 100000).toFixed(1)}L`, icon: FiDollarSign, color: 'text-yellow-500' }
  ]

  const statusData = [
    { name: 'Pending', value: dashboard?.pending || 0 },
    { name: 'Approved', value: dashboard?.approved || 0 },
    { name: 'Rejected', value: dashboard?.rejected || 0 },
    { name: 'Manual Review', value: dashboard?.manual_review || 0 }
  ].filter(d => d.value > 0)

  const riskData = (dashboard?.risk_distribution || []).map(r => ({
    name: r.level, count: r.count
  }))

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">Bank Dashboard</h1>
        <p className="text-gray-500">Overview of loan applications and portfolio health.</p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className="card">
            <div className="flex items-center gap-3">
              <s.icon className={`w-8 h-8 ${s.color}`} />
              <div>
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-xs text-gray-500">{s.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-bold mb-4">Application Status</h2>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-center text-gray-400 py-12">No application data yet</p>}
        </div>

        <div className="card">
          <h2 className="font-bold mb-4">Risk Distribution</h2>
          {riskData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={riskData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-center text-gray-400 py-12">No risk data yet</p>}
        </div>
      </div>

      {(dashboard?.recent_applications || []).length > 0 && (
        <div className="card">
          <h2 className="font-bold mb-4">Recent Applications</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b dark:border-gray-700 text-gray-500">
                  <th className="text-left py-2">Applicant</th>
                  <th className="text-left py-2">Amount</th>
                  <th className="text-left py-2">Risk</th>
                  <th className="text-left py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.recent_applications.slice(0, 5).map((app, i) => (
                  <tr key={i} className="border-b dark:border-gray-700 last:border-0">
                    <td className="py-2 font-medium">{app.user_name || 'N/A'}</td>
                    <td className="py-2">₹{(app.amount || 0).toLocaleString()}</td>
                    <td className="py-2">
                      <span className={`px-2 py-0.5 rounded-full text-xs ${
                        app.risk_level === 'low' ? 'bg-green-100 text-green-700' :
                        app.risk_level === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                      }`}>{app.risk_level || 'N/A'}</span>
                    </td>
                    <td className="py-2 capitalize">{app.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
