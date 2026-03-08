import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useDarkMode } from '../../hooks/useApi'
import { useState } from 'react'
import { HiMenu, HiX, HiMoon, HiSun, HiLogout, HiUser } from 'react-icons/hi'

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()
  const [dark, setDark] = useDarkMode()
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-dark-800/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">GC</span>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
              GIGCREDIT
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            {!isAuthenticated ? (
              <>
                <Link to="/about" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 transition-colors">About</Link>
                <Link to="/login" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 transition-colors">Login</Link>
                <Link to="/signup" className="btn-primary text-sm !py-2 !px-4">Get Started</Link>
              </>
            ) : (
              <>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Welcome, <span className="font-semibold text-primary-600">{user?.full_name}</span>
                </span>
                <Link to="/profile" className="text-gray-600 dark:text-gray-300 hover:text-primary-600">
                  <HiUser className="w-5 h-5" />
                </Link>
                <button onClick={handleLogout} className="text-gray-600 dark:text-gray-300 hover:text-red-500">
                  <HiLogout className="w-5 h-5" />
                </button>
              </>
            )}
            <button onClick={() => setDark(!dark)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-900">
              {dark ? <HiSun className="w-5 h-5 text-yellow-400" /> : <HiMoon className="w-5 h-5 text-gray-600" />}
            </button>
          </div>

          {/* Mobile toggle */}
          <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <HiX className="w-6 h-6" /> : <HiMenu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-dark-800 p-4 space-y-3">
          {!isAuthenticated ? (
            <>
              <Link to="/about" className="block py-2" onClick={() => setMobileOpen(false)}>About</Link>
              <Link to="/login" className="block py-2" onClick={() => setMobileOpen(false)}>Login</Link>
              <Link to="/signup" className="block btn-primary text-center" onClick={() => setMobileOpen(false)}>Get Started</Link>
            </>
          ) : (
            <>
              <Link to="/profile" className="block py-2" onClick={() => setMobileOpen(false)}>Profile</Link>
              <button onClick={() => { handleLogout(); setMobileOpen(false) }} className="block py-2 text-red-500">Logout</button>
            </>
          )}
          <button onClick={() => setDark(!dark)} className="flex items-center gap-2 py-2">
            {dark ? <HiSun className="w-5 h-5" /> : <HiMoon className="w-5 h-5" />}
            {dark ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      )}
    </nav>
  )
}
