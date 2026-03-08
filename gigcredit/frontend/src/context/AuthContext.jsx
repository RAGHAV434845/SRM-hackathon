import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('gigcredit_user')
    return saved ? JSON.parse(saved) : null
  })
  const [loading, setLoading] = useState(false)

  // Fetch full profile on app load if user is already logged in
  useEffect(() => {
    const token = localStorage.getItem('gigcredit_token')
    if (token && user) {
      fetchFullProfile(user)
    }
  }, [])

  const fetchFullProfile = async (baseData) => {
    try {
      const meRes = await authAPI.getMe()
      const full = { ...baseData, ...meRes.data, name: meRes.data.full_name || baseData.full_name, platform: meRes.data.gig_platform || '' }
      localStorage.setItem('gigcredit_user', JSON.stringify(full))
      setUser(full)
      return full
    } catch {
      return baseData
    }
  }

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password })
    const userData = res.data
    localStorage.setItem('gigcredit_token', userData.access_token)
    localStorage.setItem('gigcredit_user', JSON.stringify(userData))
    setUser(userData)
    const full = await fetchFullProfile(userData)
    return full
  }

  const register = async (data) => {
    const res = await authAPI.register(data)
    const userData = res.data
    localStorage.setItem('gigcredit_token', userData.access_token)
    localStorage.setItem('gigcredit_user', JSON.stringify(userData))
    setUser(userData)
    const full = await fetchFullProfile(userData)
    return full
  }

  const logout = () => {
    localStorage.removeItem('gigcredit_token')
    localStorage.removeItem('gigcredit_user')
    setUser(null)
  }

  const isAuthenticated = !!user
  const isGigWorker = user?.role === 'gig_worker'
  const isBank = user?.role === 'bank'
  const isAdmin = user?.role === 'admin'

  return (
    <AuthContext.Provider value={{
      user, setUser, login, register, logout, loading,
      isAuthenticated, isGigWorker, isBank, isAdmin
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
