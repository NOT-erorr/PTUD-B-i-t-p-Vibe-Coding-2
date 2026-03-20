import { useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const titleByPath = {
  '/dashboard': 'Dashboard',
  '/dashboardsite': 'Dashboard Site',
  '/readers': 'Readers',
  '/books': 'Books',
  '/borrow': 'Borrow / Return',
  '/reports': 'Reports',
  '/users': 'Users',
}

export default function Navbar() {
  const location = useLocation()
  const { user } = useAuth()

  const pageTitle = titleByPath[location.pathname] || 'Library Management'

  return (
    <header className="navbar">
      <div className="navbar__left">
        <div className="navbar__title">{pageTitle}</div>
        <div className="navbar__subtitle">
          Signed in as {user?.fullName || user?.username}
        </div>
      </div>
    </header>
  )
}

