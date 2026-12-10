import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import type { Role, User } from '../lib/types'

export const staffDashboard = '/dashboard/staff'
export const candidateDashboard = '/dashboard'

export function homeFor(user: User | null) {
  if (!user) return '/login'
  return user.role === 'candidate' ? candidateDashboard : staffDashboard
}

export default function ProtectedRoute({ roles }: { roles?: Role[] }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="grid min-h-dvh place-items-center bg-[#f9f9f9]">
        <p className="animate-pulse text-sm text-[#757575]">Carregando...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homeFor(user)} replace />
  }

  return <Outlet />
}
