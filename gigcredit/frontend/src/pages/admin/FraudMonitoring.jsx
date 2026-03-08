import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { adminAPI } from '../../services/api'
import { FiAlertTriangle, FiShield, FiRefreshCw, FiEye } from 'react-icons/fi'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function FraudMonitoring() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchData = async () => {
    try {
      const res = await adminAPI.getFraudMonitoring()
      setData(res.data)
    } catch { /* empty */ }
    setLoading(false)
    setRefreshing(false)
  }

  useEffect(() => { fetchData() }, [])

  const refresh = () => { setRefreshing(true); fetchData() }

  const severityColor = (sev) => {
    if (sev === 'high' || sev === 'critical') return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
    if (sev === 'medium') return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
    return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
  }

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full"></div></div>

  const categoryData = (data?.categories || []).map(c => ({ name: c.category || c.type, count: c.count }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold">Fraud Monitoring</h1>
          <p className="text-gray-500">Detect suspicious patterns and anomalous behavior.</p>
        </motion.div>
        <button onClick={refresh} disabled={refreshing}
          className="btn-primary flex items-center gap-2">
          <FiRefreshCw className={refreshing ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Flags', value: data?.total_flags || 0, icon: FiAlertTriangle, color: 'text-red-500' },
          { label: 'Critical', value: data?.critical || 0, icon: FiShield, color: 'text-red-600' },
          { label: 'Under Review', value: data?.under_review || 0, icon: FiEye, color: 'text-yellow-500' },
          { label: 'Resolved', value: data?.resolved || 0, icon: FiShield, color: 'text-green-500' }
        ].map(s => (
          <div key={s.label} className="card">
            <s.icon className={`w-6 h-6 ${s.color} mb-2`} />
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-xs text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {categoryData.length > 0 && (
        <div className="card">
          <h2 className="font-bold mb-4">Flags by Category</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#ef4444" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="card">
        <h2 className="font-bold mb-4">Suspicious Activities</h2>
        {(data?.suspicious_activities || []).length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <FiShield className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No suspicious activities detected.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {data.suspicious_activities.map((act, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800 border-l-4 border-red-500">
                <FiAlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-medium text-sm">{act.type || act.pattern || 'Suspicious Pattern'}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs ${severityColor(act.severity)}`}>{act.severity}</span>
                  </div>
                  <p className="text-sm text-gray-500">{act.description || act.details}</p>
                  <div className="flex gap-4 mt-1 text-xs text-gray-400">
                    {act.user_id && <span>User: {act.user_id}</span>}
                    {act.timestamp && <span>{new Date(act.timestamp).toLocaleString()}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {(data?.risk_flags || []).length > 0 && (
        <div className="card">
          <h2 className="font-bold mb-4">Risk Flags Log</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b dark:border-gray-700 text-gray-500">
                  <th className="text-left py-2">Type</th>
                  <th className="text-left py-2">User</th>
                  <th className="text-left py-2">Severity</th>
                  <th className="text-left py-2">Notes</th>
                  <th className="text-left py-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {data.risk_flags.map((flag, i) => (
                  <tr key={i} className="border-b dark:border-gray-700 last:border-0">
                    <td className="py-2 capitalize">{flag.flag_type?.replace('_', ' ') || 'N/A'}</td>
                    <td className="py-2 font-mono text-xs">{flag.user_id?.slice(0, 8) || 'N/A'}...</td>
                    <td className="py-2"><span className={`px-2 py-0.5 rounded-full text-xs ${severityColor(flag.severity)}`}>{flag.severity}</span></td>
                    <td className="py-2 text-gray-500 max-w-xs truncate">{flag.notes || '—'}</td>
                    <td className="py-2 text-gray-500">{flag.created_at ? new Date(flag.created_at).toLocaleDateString() : 'N/A'}</td>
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
