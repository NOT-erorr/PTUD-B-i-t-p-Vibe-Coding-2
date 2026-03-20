import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function PrivateRoute() {
  const { loading, isAuthenticated } = useAuth()

  if (loading) {
    return (
      <div className="app-page app-page--center">
        <div className="spinner" aria-label="Loading" />
        <div className="muted">Checking authentication...</div>
      </div>
    )
  }

  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

