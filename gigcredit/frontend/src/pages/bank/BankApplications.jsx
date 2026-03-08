import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { bankAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { FiCheck, FiX, FiEye, FiChevronDown, FiChevronUp } from 'react-icons/fi'

export default function BankApplications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [expanded, setExpanded] = useState(null)
  const [reviewNote, setReviewNote] = useState('')
  const [reviewing, setReviewing] = useState(null)

  useEffect(() => {
    bankAPI.getApplications().then(res => {
      setApplications(res.data.applications || res.data || [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const handleReview = async (appId, decision) => {
    setReviewing(appId)
    try {
      await bankAPI.reviewApplication(appId, { decision, reason: reviewNote })
      setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: decision === 'approve' ? 'approved' : 'rejected' } : a))
      toast.success(`Application ${decision}d`)
      setExpanded(null)
      setReviewNote('')
    } catch {
      toast.error('Review failed')
    } finally { setReviewing(null) }
  }

  const filtered = filter === 'all' ? applications : applications.filter(a => a.status === filter)

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full"></div></div>

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">Loan Applications</h1>
        <p className="text-gray-500">Review and manage loan applications from gig workers.</p>
      </motion.div>

      <div className="flex gap-2 flex-wrap">
        {['all', 'pending', 'manual_review', 'approved', 'rejected'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded-full text-sm capitalize transition-all ${
              filter === f ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
            }`}>{f.replace('_', ' ')} ({f === 'all' ? applications.length : applications.filter(a => a.status === f).length})</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card text-center py-12 text-gray-400">No applications found.</div>
      ) : (
        <div className="space-y-3">
          {filtered.map(app => (
            <div key={app.id} className="card">
              <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpanded(expanded === app.id ? null : app.id)}>
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                    app.status === 'approved' ? 'bg-green-500' : app.status === 'rejected' ? 'bg-red-500' : 'bg-yellow-500'
                  }`}>{(app.user_name || 'U')[0].toUpperCase()}</div>
                  <div>
                    <h3 className="font-semibold">{app.user_name || 'Applicant'}</h3>
                    <p className="text-sm text-gray-500">₹{(app.amount || 0).toLocaleString()} • {app.product_name || 'Loan'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs ${
                    app.status === 'approved' ? 'bg-green-100 text-green-700' :
                    app.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>{app.status?.replace('_', ' ')}</span>

                  {app.eligibility_score != null && (
                    <span className={`text-sm font-bold ${app.eligibility_score >= 60 ? 'text-green-500' : app.eligibility_score >= 30 ? 'text-yellow-500' : 'text-red-500'}`}>
                      Score: {app.eligibility_score}
                    </span>
                  )}

                  {expanded === app.id ? <FiChevronUp /> : <FiChevronDown />}
                </div>
              </div>

              {expanded === app.id && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="mt-4 border-t dark:border-gray-700 pt-4">
                  <div className="grid md:grid-cols-3 gap-3 text-sm mb-4">
                    {[
                      ['Monthly Income', `₹${(app.monthly_income || 0).toLocaleString()}`],
                      ['Credit Score', app.credit_score || 'N/A'],
                      ['Trust Score', app.trust_score || 'N/A'],
                      ['Risk Level', app.risk_level || 'N/A'],
                      ['Platform', app.platform || 'N/A'],
                      ['Applied', app.created_at ? new Date(app.created_at).toLocaleDateString() : 'N/A']
                    ].map(([l, v]) => (
                      <div key={l} className="bg-gray-50 dark:bg-gray-800 p-2 rounded">
                        <span className="text-gray-500 text-xs">{l}</span>
                        <p className="font-medium">{v}</p>
                      </div>
                    ))}
                  </div>

                  {(app.status === 'pending' || app.status === 'manual_review') && (
                    <div className="space-y-3">
                      <textarea placeholder="Review notes..." value={reviewNote} onChange={e => setReviewNote(e.target.value)}
                        className="input w-full h-20 resize-none" />
                      <div className="flex gap-2">
                        <button onClick={() => handleReview(app.id, 'approve')} disabled={reviewing === app.id}
                          className="btn-primary flex items-center gap-1"><FiCheck /> Approve</button>
                        <button onClick={() => handleReview(app.id, 'reject')} disabled={reviewing === app.id}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-1"><FiX /> Reject</button>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
