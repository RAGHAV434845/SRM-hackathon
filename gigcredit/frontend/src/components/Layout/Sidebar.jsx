import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useState } from 'react'
import {
  HiHome, HiCalculator, HiBeaker, HiHeart, HiShoppingCart,
  HiCreditCard, HiCash, HiShieldCheck, HiUserCircle,
  HiOfficeBuilding, HiDocumentText, HiExclamation,
  HiChartBar, HiUsers, HiMenuAlt2, HiX
} from 'react-icons/hi'

const userLinks = [
  { to: '/dashboard', icon: HiHome, label: 'Dashboard' },
  { to: '/loan-checker', icon: HiCalculator, label: 'Loan Checker' },
  { to: '/simulator', icon: HiBeaker, label: 'What-If Simulator' },
  { to: '/financial-health', icon: HiHeart, label: 'Financial Health' },
  { to: '/marketplace', icon: HiShoppingCart, label: 'Loan Marketplace' },
  { to: '/my-loans', icon: HiCreditCard, label: 'My Loans' },
  { to: '/pay-emi', icon: HiCash, label: 'Pay EMI' },
  { to: '/trust-score', icon: HiShieldCheck, label: 'Trust Score' },
  { to: '/profile', icon: HiUserCircle, label: 'Profile' },
]

const bankLinks = [
  { to: '/bank/dashboard', icon: HiOfficeBuilding, label: 'Bank Dashboard' },
  { to: '/bank/applications', icon: HiDocumentText, label: 'Applications' },
]

const adminLinks = [
  { to: '/admin/dashboard', icon: HiChartBar, label: 'Admin Dashboard' },
  { to: '/admin/users', icon: HiUsers, label: 'User Management' },
  { to: '/admin/fraud', icon: HiExclamation, label: 'Fraud Monitor' },
]

export default function Sidebar() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)

  let links = userLinks
  if (user?.role === 'bank') links = bankLinks
  if (user?.role === 'admin') links = [...adminLinks, ...bankLinks]

  const navContent = (
    <div className="p-4 space-y-1">
      <div className="px-3 py-2 mb-4">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          {user?.role === 'admin' ? 'Admin Panel' : user?.role === 'bank' ? 'Bank Portal' : 'Navigation'}
        </p>
      </div>
      {links.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
            ${isActive
              ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-dark-800 hover:text-gray-900 dark:hover:text-gray-200'
            }`
          }
        >
          <Icon className="w-5 h-5" />
          {label}
        </NavLink>
      ))}
    </div>
  )

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setOpen(!open)}
        className="lg:hidden fixed bottom-4 left-4 z-50 p-3 bg-primary-600 text-white rounded-full shadow-lg"
      >
        {open ? <HiX className="w-6 h-6" /> : <HiMenuAlt2 className="w-6 h-6" />}
      </button>

      {/* Mobile overlay */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-16 left-0 bottom-0 w-64 bg-white dark:bg-dark-800
        border-r border-gray-200 dark:border-gray-800 overflow-y-auto z-40
        transition-transform duration-300
        ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {navContent}
      </aside>
    </>
  )
}
