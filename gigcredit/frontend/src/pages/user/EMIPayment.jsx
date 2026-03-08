import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { loanAPI, paymentAPI } from '../../services/api'
import toast from 'react-hot-toast'

export default function EMIPayment() {
  const [loans, setLoans] = useState([])
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [paying, setPaying] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [loanRes, payRes] = await Promise.all([
          loanAPI.getMyLoans(),
          paymentAPI.getAllPayments()
        ])
        setLoans(loanRes.data.loans?.filter(l => l.status !== 'completed') || [])
        setPayments(payRes.data.payments || [])
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const handlePay = async (loan) => {
    setPaying(loan.id)
    try {
      const res = await paymentAPI.payEMI({
        loan_id: loan.id,
        amount: loan.emi_amount,
        payment_method: 'razorpay'
      })
      toast.success(`EMI paid! ${res.data.remaining} EMIs remaining`)
      // Refresh data
      const loanRes = await loanAPI.getMyLoans()
      setLoans(loanRes.data.loans?.filter(l => l.status !== 'completed') || [])
      const payRes = await paymentAPI.getAllPayments()
      setPayments(payRes.data.payments || [])
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Payment failed')
    } finally {
      setPaying(null)
    }
  }

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full"></div></div>

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">EMI Payments</h1>
        <p className="text-gray-500">Pay your loan EMIs and track payment history.</p>
      </motion.div>

      {/* Active Loans for Payment */}
      {loans.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-4">
          {loans.map((loan) => (
            <div key={loan.id} className="card">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="font-bold text-lg">{loan.loan_id}</p>
                  <p className="text-sm text-gray-500">{loan.purpose}</p>
                </div>
                <span className="text-sm font-bold text-primary-600">
                  EMI: ₹{loan.emi_amount?.toLocaleString()}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 text-sm mb-4">
                <div className="text-center p-2 bg-gray-50 dark:bg-dark-900 rounded-lg">
                  <p className="text-xs text-gray-500">Paid</p>
                  <p className="font-bold text-green-600">{loan.emis_paid}</p>
                </div>
                <div className="text-center p-2 bg-gray-50 dark:bg-dark-900 rounded-lg">
                  <p className="text-xs text-gray-500">Remaining</p>
                  <p className="font-bold text-orange-600">{loan.total_emis - loan.emis_paid}</p>
                </div>
                <div className="text-center p-2 bg-gray-50 dark:bg-dark-900 rounded-lg">
                  <p className="text-xs text-gray-500">Total</p>
                  <p className="font-bold">{loan.total_emis}</p>
                </div>
              </div>

              <div className="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-full mb-4">
                <div className="h-3 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full transition-all"
                  style={{ width: `${loan.total_emis > 0 ? (loan.emis_paid / loan.total_emis * 100) : 0}%` }} />
              </div>

              <button
                onClick={() => handlePay(loan)}
                disabled={paying === loan.id}
                className="btn-accent w-full disabled:opacity-50"
              >
                {paying === loan.id ? 'Processing...' : `Pay ₹${loan.emi_amount?.toLocaleString()} EMI`}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12">
          <div className="text-5xl mb-4">✅</div>
          <h3 className="font-bold text-lg">No Active EMIs</h3>
          <p className="text-gray-500 text-sm">All caught up! No pending EMI payments.</p>
        </div>
      )}

      {/* Payment History */}
      {payments.length > 0 && (
        <div className="card">
          <h2 className="font-bold mb-4">Payment History</h2>
          <div className="space-y-3">
            {payments.slice(0, 20).map((payment) => (
              <div key={payment.id} className="flex justify-between items-center py-3 border-b dark:border-gray-800 last:border-b-0">
                <div>
                  <p className="font-medium text-sm">{payment.payment_id}</p>
                  <p className="text-xs text-gray-500">{new Date(payment.paid_at).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-600">₹{payment.amount?.toLocaleString()}</p>
                  <p className="text-xs text-gray-500">{payment.payment_method}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
