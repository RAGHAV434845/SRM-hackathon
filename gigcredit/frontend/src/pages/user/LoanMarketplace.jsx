import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { loanAPI } from '../../services/api'
import toast from 'react-hot-toast'

export default function LoanMarketplace() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(null)
  const [form, setForm] = useState({ amount: '', term_months: 12, purpose: '', monthly_income: '' })

  useEffect(() => {
    loanAPI.getProducts().then(res => {
      setProducts(res.data.products || [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const handleApply = async (product) => {
    if (!form.amount || !form.purpose || !form.monthly_income) {
      toast.error('Please fill amount, purpose, and monthly income')
      return
    }
    try {
      const res = await loanAPI.apply({
        loan_product_id: product.id,
        amount: Number(form.amount),
        term_months: form.term_months,
        purpose: form.purpose,
        monthly_income: Number(form.monthly_income)
      })
      toast.success(`Application ${res.data.status}: ${res.data.decision_reason}`)
      setApplying(null)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Application failed')
    }
  }

  if (loading) {
    return <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full"></div></div>
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">Loan Marketplace</h1>
        <p className="text-gray-500">Browse loan products tailored for gig workers.</p>
      </motion.div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product, i) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card hover:shadow-xl transition-shadow"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-bold text-lg">{product.name}</h3>
                <p className="text-sm text-gray-500">{product.provider}</p>
              </div>
              <span className="px-3 py-1 bg-primary-50 dark:bg-primary-900/30 text-primary-600 text-sm font-bold rounded-lg">
                {product.interest_rate}% p.a.
              </span>
            </div>

            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{product.description}</p>

            <div className="grid grid-cols-2 gap-2 text-sm mb-4">
              <div className="p-2 bg-gray-50 dark:bg-dark-900 rounded-lg">
                <p className="text-gray-500 text-xs">Amount Range</p>
                <p className="font-semibold">₹{product.min_amount.toLocaleString()} - ₹{product.max_amount.toLocaleString()}</p>
              </div>
              <div className="p-2 bg-gray-50 dark:bg-dark-900 rounded-lg">
                <p className="text-gray-500 text-xs">Tenure</p>
                <p className="font-semibold">{product.min_tenure_months} - {product.max_tenure_months} months</p>
              </div>
            </div>

            {product.features?.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-4">
                {product.features.map((f, fi) => (
                  <span key={fi} className="px-2 py-0.5 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 text-xs rounded-full">
                    {f}
                  </span>
                ))}
              </div>
            )}

            <p className="text-xs text-gray-500 mb-3">Min Score: {product.min_eligibility_score}/100</p>

            {applying === product.id ? (
              <div className="space-y-2">
                <input type="number" className="input-field text-sm" placeholder="Loan Amount (₹)"
                  value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                <input type="number" className="input-field text-sm" placeholder="Monthly Income (₹)"
                  value={form.monthly_income} onChange={(e) => setForm({ ...form, monthly_income: e.target.value })} />
                <input type="text" className="input-field text-sm" placeholder="Purpose"
                  value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} />
                <select className="input-field text-sm" value={form.term_months}
                  onChange={(e) => setForm({ ...form, term_months: Number(e.target.value) })}>
                  {[3, 6, 12, 18, 24, 36, 48].filter(t => t >= product.min_tenure_months && t <= product.max_tenure_months)
                    .map(t => <option key={t} value={t}>{t} months</option>)}
                </select>
                <div className="flex gap-2">
                  <button onClick={() => handleApply(product)} className="btn-primary flex-1 !py-2 text-sm">Apply</button>
                  <button onClick={() => setApplying(null)} className="btn-secondary flex-1 !py-2 text-sm">Cancel</button>
                </div>
              </div>
            ) : (
              <button onClick={() => setApplying(product.id)} className="btn-primary w-full !py-2.5 text-sm">
                Apply Now
              </button>
            )}
          </motion.div>
        ))}
      </div>

      {products.length === 0 && (
        <div className="card text-center py-16">
          <p className="text-gray-500">No loan products available yet. Check back soon!</p>
        </div>
      )}
    </div>
  )
}
