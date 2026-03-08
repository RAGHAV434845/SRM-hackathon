import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { loanAPI } from '../../services/api'
import { HiClock, HiCheckCircle, HiXCircle, HiCash } from 'react-icons/hi'

const statusIcons = {
  pending: { icon: HiClock, color: 'text-yellow-500', bg: 'bg-yellow-50' },
  approved: { icon: HiCheckCircle, color: 'text-green-500', bg: 'bg-green-50' },
  rejected: { icon: HiXCircle, color: 'text-red-500', bg: 'bg-red-50' },
  disbursed: { icon: HiCash, color: 'text-blue-500', bg: 'bg-blue-50' },
  completed: { icon: HiCheckCircle, color: 'text-green-700', bg: 'bg-green-100' },
}

export default function LoanDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loanAPI.getHistory().then(res => {
      setData(res.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full"></div></div>

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">My Loans</h1>
        <p className="text-gray-500">Track your loan applications and active loans.</p>
      </motion.div>

      {/* Summary Cards */}
      {data?.summary && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { label: 'Total Applications', value: data.summary.total_applications, color: 'text-blue-600' },
            { label: 'Approved', value: data.summary.approved, color: 'text-green-600' },
            { label: 'Rejected', value: data.summary.rejected, color: 'text-red-600' },
            { label: 'Pending', value: data.summary.pending, color: 'text-yellow-600' },
            { label: 'Active Loans', value: data.summary.active_loans, color: 'text-purple-600' },
          ].map(s => (
            <div key={s.label} className="card text-center">
              <p className="text-xs text-gray-500">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Active Loans */}
      {data?.loans?.length > 0 && (
        <div>
          <h2 className="text-lg font-bold mb-4">Active Loans</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {data.loans.map((loan) => (
              <div key={loan.id} className="card">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="font-bold text-lg">{loan.loan_id}</p>
                    <p className="text-sm text-gray-500">{loan.purpose}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-lg text-xs font-semibold ${
                    loan.status === 'approved' ? 'bg-green-100 text-green-700' :
                    loan.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>{loan.status?.toUpperCase()}</span>
                </div>

                <div className="grid grid-cols-3 gap-3 text-sm mb-4">
                  <div>
                    <p className="text-gray-500">Amount</p>
                    <p className="font-bold">₹{loan.amount?.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">EMI</p>
                    <p className="font-bold">₹{loan.emi_amount?.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Rate</p>
                    <p className="font-bold">{loan.interest_rate}%</p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>EMIs Paid: {loan.emis_paid}/{loan.total_emis}</span>
                    <span>{loan.total_emis > 0 ? Math.round(loan.emis_paid / loan.total_emis * 100) : 0}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full">
                    <div className="h-2 bg-primary-600 rounded-full transition-all"
                      style={{ width: `${loan.total_emis > 0 ? (loan.emis_paid / loan.total_emis * 100) : 0}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Applications List */}
      {data?.applications?.length > 0 && (
        <div>
          <h2 className="text-lg font-bold mb-4">All Applications</h2>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b dark:border-gray-700">
                    <th className="text-left py-3 px-4 font-semibold">Loan ID</th>
                    <th className="text-left py-3 px-4 font-semibold">Amount</th>
                    <th className="text-left py-3 px-4 font-semibold">Status</th>
                    <th className="text-left py-3 px-4 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {data.applications.map((app) => {
                    const si = statusIcons[app.status] || statusIcons.pending
                    return (
                      <tr key={app.id} className="border-b dark:border-gray-800 last:border-b-0">
                        <td className="py-3 px-4 font-medium">{app.loan_id}</td>
                        <td className="py-3 px-4">₹{app.amount?.toLocaleString()}</td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold ${si.bg} ${si.color}`}>
                            <si.icon className="w-3.5 h-3.5" />
                            {app.status?.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-500">{new Date(app.created_at).toLocaleDateString()}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {(!data?.loans?.length && !data?.applications?.length) && (
        <div className="card text-center py-16">
          <div className="text-6xl mb-4">📄</div>
          <h3 className="text-lg font-bold mb-2">No Loans Yet</h3>
          <p className="text-gray-500">Visit the Loan Marketplace to apply for a loan.</p>
        </div>
      )}
    </div>
  )
}
