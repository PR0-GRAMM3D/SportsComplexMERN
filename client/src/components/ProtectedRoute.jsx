import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * Gate authenticated pages.
 *
 * - While auth state is loading (initial /auth/me call) we show a spinner so
 *   we don't briefly redirect to /login during a valid session restore.
 * - If staffOnly is set, regular users are bounced to /staff/login so they
 *   can use the staff endpoint instead.
 */
export default function ProtectedRoute({ children, staffOnly = false }) {
  const { user, isStaff, loading } = useAuth()

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-nust-blue" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />
  if (staffOnly && !isStaff) return <Navigate to="/staff/login" replace />

  return children
}
