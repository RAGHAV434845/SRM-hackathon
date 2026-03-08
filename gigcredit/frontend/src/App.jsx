import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

// Layout
import Navbar from './components/Layout/Navbar'
import Sidebar from './components/Layout/Sidebar'

// Public Pages
import Home from './pages/public/Home'
import About from './pages/public/About'

// Auth Pages
import Login from './pages/auth/Login'
import Signup from './pages/auth/Signup'

// User Pages
import Dashboard from './pages/user/Dashboard'
import LoanChecker from './pages/user/LoanChecker'
import WhatIfSimulator from './pages/user/WhatIfSimulator'
import FinancialHealth from './pages/user/FinancialHealth'
import LoanMarketplace from './pages/user/LoanMarketplace'
import LoanDashboard from './pages/user/LoanDashboard'
import EMIPayment from './pages/user/EMIPayment'
import TrustScore from './pages/user/TrustScore'
import Profile from './pages/user/Profile'

// Bank Pages
import BankDashboard from './pages/bank/BankDashboard'
import BankApplications from './pages/bank/BankApplications'
import RiskAnalysis from './pages/bank/RiskAnalysis'

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard'
import UserManagement from './pages/admin/UserManagement'
import FraudMonitoring from './pages/admin/FraudMonitoring'

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" />
  if (allowedRoles && !allowedRoles.includes(user?.role)) return <Navigate to="/" />
  return children
}

function AppLayout({ children }) {
  const { isAuthenticated } = useAuth()
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      <Navbar />
      <div className="flex">
        {isAuthenticated && <Sidebar />}
        <main className={`flex-1 ${isAuthenticated ? 'ml-0 lg:ml-64' : ''}`}>
          <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Router>
      <AppLayout>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* User Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute allowedRoles={['gig_worker']}><Dashboard /></ProtectedRoute>
          } />
          <Route path="/loan-checker" element={
            <ProtectedRoute allowedRoles={['gig_worker']}><LoanChecker /></ProtectedRoute>
          } />
          <Route path="/simulator" element={
            <ProtectedRoute allowedRoles={['gig_worker']}><WhatIfSimulator /></ProtectedRoute>
          } />
          <Route path="/financial-health" element={
            <ProtectedRoute allowedRoles={['gig_worker']}><FinancialHealth /></ProtectedRoute>
          } />
          <Route path="/marketplace" element={
            <ProtectedRoute allowedRoles={['gig_worker']}><LoanMarketplace /></ProtectedRoute>
          } />
          <Route path="/my-loans" element={
            <ProtectedRoute allowedRoles={['gig_worker']}><LoanDashboard /></ProtectedRoute>
          } />
          <Route path="/pay-emi" element={
            <ProtectedRoute allowedRoles={['gig_worker']}><EMIPayment /></ProtectedRoute>
          } />
          <Route path="/trust-score" element={
            <ProtectedRoute allowedRoles={['gig_worker']}><TrustScore /></ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute><Profile /></ProtectedRoute>
          } />

          {/* Bank Routes */}
          <Route path="/bank/dashboard" element={
            <ProtectedRoute allowedRoles={['bank', 'admin']}><BankDashboard /></ProtectedRoute>
          } />
          <Route path="/bank/applications" element={
            <ProtectedRoute allowedRoles={['bank', 'admin']}><BankApplications /></ProtectedRoute>
          } />
          <Route path="/bank/risk/:userId" element={
            <ProtectedRoute allowedRoles={['bank', 'admin']}><RiskAnalysis /></ProtectedRoute>
          } />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute allowedRoles={['admin']}><UserManagement /></ProtectedRoute>
          } />
          <Route path="/admin/fraud" element={
            <ProtectedRoute allowedRoles={['admin']}><FraudMonitoring /></ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </AppLayout>
    </Router>
  )
}
