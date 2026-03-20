import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import Button from './Button.jsx'

const navItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/dashboardsite', label: 'Dashboard Site' },
  { to: '/readers', label: 'Readers' },
  { to: '/books', label: 'Books' },
  { to: '/borrow', label: 'Borrow / Return' },
  { to: '/reports', label: 'Reports' },
  { to: '/users', label: 'Users' },
]

export default function Sidebar() {
  const { logout, user } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <div className="sidebar__brand-title">Library</div>
        <div className="sidebar__brand-subtitle">Management System</div>
      </div>

      <nav className="sidebar__nav">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__user">
          <div className="sidebar__user-name">
            {user?.fullName || user?.username || 'Admin'}
          </div>
          <div className="sidebar__user-role">{user?.role || ''}</div>
        </div>

        <Button
          variant="secondary"
          className="sidebar__logout"
          type="button"
          onClick={handleLogout}
        >
          Logout
        </Button>
      </div>
    </aside>
  )
}

