import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import PrivateRoute from './components/PrivateRoute.jsx'
import AppLayout from './layouts/AppLayout.jsx'

import LoginPage from './pages/LoginPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import DashboardSitePage from './pages/DashboardSitePage.jsx'
import ReadersPage from './pages/ReadersPage.jsx'
import BooksPage from './pages/BooksPage.jsx'
import BorrowReturnPage from './pages/BorrowReturnPage.jsx'
import ReportsPage from './pages/ReportsPage.jsx'
import UsersPage from './pages/UsersPage.jsx'

function RootRedirect() {
  const { isAuthenticated } = useAuth()
  return <Navigate to={isAuthenticated() ? '/dashboard' : '/login'} replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<PrivateRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/dashboardsite" element={<DashboardSitePage />} />
          <Route path="/readers" element={<ReadersPage />} />
          <Route path="/books" element={<BooksPage />} />
          <Route path="/borrow" element={<BorrowReturnPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/users" element={<UsersPage />} />
        </Route>
      </Route>

      <Route path="/" element={<RootRedirect />} />
      <Route path="*" element={<RootRedirect />} />
    </Routes>
  )
}
