import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { authAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { FiUser, FiMail, FiPhone, FiShield, FiEdit2, FiSave } from 'react-icons/fi'

export default function Profile() {
  const { user, setUser } = useAuth()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', platform: '', monthly_income: '' })
  const [saving, setSaving] = useState(false)
  const [verifyPhone, setVerifyPhone] = useState(false)
  const [otp, setOtp] = useState('')

  useEffect(() => {
    if (user) {
      setForm({
        name: user.full_name || user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        platform: user.gig_platform || user.platform || '',
        monthly_income: user.monthly_income || ''
      })
    }
  }, [user])

  const handleSave = async () => {
    setSaving(true)
    try {
      await authAPI.updateProfile({
        full_name: form.name,
        phone: form.phone,
        gig_platform: form.platform
      })
      const meRes = await authAPI.getMe()
      const updated = { ...user, ...meRes.data, name: meRes.data.full_name, platform: meRes.data.gig_platform || '' }
      localStorage.setItem('gigcredit_user', JSON.stringify(updated))
      setUser(updated)
      setEditing(false)
      toast.success('Profile updated')
    } catch {
      toast.error('Failed to update')
    } finally { setSaving(false) }
  }

  const handleVerifyPhone = async () => {
    try {
      await authAPI.verifyPhone({ phone: form.phone, otp })
      setUser(prev => ({ ...prev, phone_verified: true }))
      setVerifyPhone(false)
      toast.success('Phone verified!')
    } catch {
      toast.error('Invalid OTP. Demo OTP: 123456')
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">My Profile</h1>
        <p className="text-gray-500">Manage your account details and verification status.</p>
      </motion.div>

      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
              <FiUser className="w-8 h-8 text-primary-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold">{user?.full_name || user?.name || 'User'}</h2>
              <span className="text-xs bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 px-2 py-0.5 rounded-full capitalize">{user?.role?.replace('_', ' ')}</span>
            </div>
          </div>
          <button onClick={() => editing ? handleSave() : setEditing(true)} disabled={saving}
            className="btn-primary flex items-center gap-2">
            {editing ? <><FiSave /> {saving ? 'Saving...' : 'Save'}</> : <><FiEdit2 /> Edit</>}
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {[
            { icon: FiUser, label: 'Full Name', key: 'name', type: 'text' },
            { icon: FiMail, label: 'Email', key: 'email', type: 'email', disabled: true },
            { icon: FiPhone, label: 'Phone', key: 'phone', type: 'tel' },
            { icon: FiUser, label: 'Gig Platform', key: 'platform', type: 'text' },
            { icon: FiUser, label: 'Monthly Income', key: 'monthly_income', type: 'number' }
          ].map(f => (
            <div key={f.key}>
              <label className="text-sm text-gray-500 flex items-center gap-1 mb-1"><f.icon className="w-4 h-4" /> {f.label}</label>
              {editing && !f.disabled ? (
                <input type={f.type} value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                  className="input w-full" />
              ) : (
                <p className="font-medium">{form[f.key] || '—'}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2 className="font-bold mb-4 flex items-center gap-2"><FiShield /> Verification Status</h2>
        <div className="space-y-3">
          {[
            { label: 'Email Verified', done: user?.email_verified },
            { label: 'Phone Verified', done: user?.phone_verified, action: !user?.phone_verified },
            { label: 'Aadhaar Verified', done: user?.aadhaar_verified },
            { label: 'KYC Complete', done: user?.kyc_complete }
          ].map(v => (
            <div key={v.label} className="flex items-center justify-between py-2 border-b dark:border-gray-700 last:border-0">
              <span>{v.label}</span>
              <div className="flex items-center gap-2">
                <span className={`text-sm font-medium ${v.done ? 'text-green-500' : 'text-gray-400'}`}>
                  {v.done ? '✓ Verified' : 'Pending'}
                </span>
                {v.action && (
                  <button onClick={() => setVerifyPhone(true)} className="text-xs text-primary-600 underline">Verify</button>
                )}
              </div>
            </div>
          ))}
        </div>

        {verifyPhone && (
          <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <p className="text-sm mb-2">Enter OTP sent to {form.phone} (Demo: 123456)</p>
            <div className="flex gap-2">
              <input type="text" value={otp} onChange={e => setOtp(e.target.value)} className="input flex-1" placeholder="Enter OTP" maxLength={6} />
              <button onClick={handleVerifyPhone} className="btn-primary">Verify</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
