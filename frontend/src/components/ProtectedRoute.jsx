import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

function ProtectedRoute({ children, requiredRole }) {
  const { user, token, role } = useAuth()
  const location = useLocation()

  if (!user || !token) {
    return <Navigate to="/" replace state={{ from: location }} />
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to={role === 'doctor' ? '/doctor' : '/my-appointments'} replace />
  }

  return children
}

export default ProtectedRoute
