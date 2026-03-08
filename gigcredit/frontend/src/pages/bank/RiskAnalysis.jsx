import { useState } from 'react'
import { motion } from 'framer-motion'
import { bankAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { FiSearch, FiAlertTriangle, FiShield } from 'react-icons/fi'

export default function RiskAnalysis() {
  const [userId, setUserId] = useState('')
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(false)
  const [flagNote, setFlagNote] = useState('')

  const analyze = async () => {
    if (!userId.trim()) return toast.error('Enter a user ID')
    setLoading(true)
    try {
      const res = await bankAPI.getRiskAnalysis(userId.trim())
      setReport(res.data)
    } catch {
      toast.error('User not found or analysis failed')
    } finally { setLoading(false) }
  }

  const flagRisk = async () => {
    try {
      await bankAPI.flagRisk({ user_id: userId, flag_type: 'manual_review', notes: flagNote, severity: 'medium' })
      toast.success('Risk flag created')
      setFlagNote('')
    } catch {
      toast.error('Failed to flag')
    }
  }

  const riskColor = (level) => {
    if (level === 'low') return 'text-green-500'
    if (level === 'medium') return 'text-yellow-500'
    return 'text-red-500'
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">Risk Analysis</h1>
        <p className="text-gray-500">Analyze borrower risk profiles in depth.</p>
      </motion.div>

      <div className="card">
        <div className="flex gap-2">
          <input type="text" value={userId} onChange={e => setUserId(e.target.value)} className="input flex-1"
            placeholder="Enter User ID to analyze" onKeyDown={e => e.key === 'Enter' && analyze()} />
          <button onClick={analyze} disabled={loading} className="btn-primary flex items-center gap-2">
            <FiSearch /> {loading ? 'Analyzing...' : 'Analyze'}
          </button>
        </div>
      </div>

      {report && (
        <>
          <div className="grid lg:grid-cols-3 gap-4">
            <div className="card text-center">
              <FiShield className={`w-12 h-12 mx-auto mb-2 ${riskColor(report.overall_risk)}`} />
              <h2 className="text-3xl font-bold capitalize">{report.overall_risk || 'N/A'}</h2>
              <p className="text-gray-500 text-sm">Overall Risk Level</p>
            </div>
            <div className="card text-center">
              <p className="text-3xl font-bold">{report.credit_score || 'N/A'}</p>
              <p className="text-gray-500 text-sm">Credit Score</p>
            </div>
            <div className="card text-center">
              <p className="text-3xl font-bold">{report.trust_score || 'N/A'}</p>
              <p className="text-gray-500 text-sm">Trust Score</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="card">
              <h2 className="font-bold mb-4">Risk Factors</h2>
              {(report.risk_factors || []).length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={report.risk_factors} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" domain={[0, 100]} />
                    <YAxis dataKey="factor" type="category" width={120} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="score" fill="#ef4444" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <p className="text-center text-gray-400 py-8">No risk factors data</p>}
            </div>

            <div className="card">
              <h2 className="font-bold mb-4">Borrower Profile</h2>
              <div className="space-y-2 text-sm">
                {Object.entries(report.profile || {}).map(([k, v]) => (
                  <div key={k} className="flex justify-between py-1 border-b dark:border-gray-700 last:border-0">
                    <span className="text-gray-500 capitalize">{k.replace(/_/g, ' ')}</span>
                    <span className="font-medium">{typeof v === 'number' ? v.toLocaleString() : String(v)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {(report.red_flags || []).length > 0 && (
            <div className="card border-l-4 border-red-500">
              <h2 className="font-bold mb-3 flex items-center gap-2 text-red-600"><FiAlertTriangle /> Red Flags</h2>
              <ul className="space-y-2">
                {report.red_flags.map((flag, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="text-red-500 mt-0.5">•</span>
                    <span>{flag}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="card">
            <h2 className="font-bold mb-3 flex items-center gap-2"><FiAlertTriangle /> Flag This User</h2>
            <textarea value={flagNote} onChange={e => setFlagNote(e.target.value)} className="input w-full h-20 resize-none mb-3"
              placeholder="Reason for flagging..." />
            <button onClick={flagRisk} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
              Submit Risk Flag
            </button>
          </div>
        </>
      )}
    </div>
  )
}
