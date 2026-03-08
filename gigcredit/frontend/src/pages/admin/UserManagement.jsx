import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { adminAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { FiSearch, FiUser, FiToggleLeft, FiToggleRight, FiAlertTriangle } from 'react-icons/fi'

export default function UserManagement() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')

  useEffect(() => {
    adminAPI.getUsers().then(res => {
      setUsers(res.data.users || res.data || [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const handleAction = async (userId, action) => {
    try {
      await adminAPI.manageUser({ user_id: userId, action })
      setUsers(prev => prev.map(u => u.id === userId ? {
        ...u,
        status: action === 'activate' ? 'active' : action === 'deactivate' ? 'inactive' : action === 'flag' ? 'flagged' : u.status
      } : u))
      toast.success(`User ${action}d`)
    } catch {
      toast.error('Action failed')
    }
  }

  const filtered = users.filter(u => {
    const matchSearch = !search || (u.name || '').toLowerCase().includes(search.toLowerCase()) || (u.email || '').toLowerCase().includes(search.toLowerCase())
    const matchRole = roleFilter === 'all' || u.role === roleFilter
    return matchSearch && matchRole
  })

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full"></div></div>

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">User Management</h1>
        <p className="text-gray-500">Manage platform users, roles, and access.</p>
      </motion.div>

      <div className="card">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              className="input w-full pl-10" placeholder="Search users by name or email..." />
          </div>
          <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="input">
            <option value="all">All Roles</option>
            <option value="gig_worker">Gig Workers</option>
            <option value="bank">Banks</option>
            <option value="admin">Admins</option>
          </select>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800 border-b dark:border-gray-700">
                <th className="text-left px-4 py-3">User</th>
                <th className="text-left px-4 py-3">Role</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Joined</th>
                <th className="text-left px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">No users found</td></tr>
              ) : filtered.map(user => (
                <tr key={user.id} className="border-b dark:border-gray-700 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                        <FiUser className="w-4 h-4 text-primary-600" />
                      </div>
                      <div>
                        <p className="font-medium">{user.name || 'N/A'}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs capitalize ${
                      user.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                      user.role === 'bank' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                    }`}>{user.role?.replace('_', ' ')}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      user.status === 'active' ? 'bg-green-100 text-green-700' :
                      user.status === 'flagged' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                    }`}>{user.status || 'active'}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {user.status !== 'inactive' ? (
                        <button onClick={() => handleAction(user.id, 'deactivate')} className="p-1.5 text-gray-400 hover:text-red-500 rounded" title="Deactivate">
                          <FiToggleRight className="w-4 h-4" />
                        </button>
                      ) : (
                        <button onClick={() => handleAction(user.id, 'activate')} className="p-1.5 text-gray-400 hover:text-green-500 rounded" title="Activate">
                          <FiToggleLeft className="w-4 h-4" />
                        </button>
                      )}
                      {user.status !== 'flagged' && (
                        <button onClick={() => handleAction(user.id, 'flag')} className="p-1.5 text-gray-400 hover:text-yellow-500 rounded" title="Flag User">
                          <FiAlertTriangle className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-sm text-gray-500 text-center">
        Showing {filtered.length} of {users.length} users
      </div>
    </div>
  )
}
