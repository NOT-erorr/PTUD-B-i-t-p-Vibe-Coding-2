import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext.jsx'
import FormInput from '../components/FormInput.jsx'
import Button from '../components/Button.jsx'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return

    setSubmitting(true)
    setFormError('')
    try {
      // Quick backend availability check for better UX on network failures.
      // If backend is down, Axios may fail without a helpful message for the user.
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
      const healthUrl = `${baseUrl.replace(/\/$/, '')}/health`
      const healthOk = await fetch(healthUrl, { method: 'GET' })
        .then((r) => r.ok)
        .catch(() => false)

      if (!healthOk) {
        setFormError(
          'Không kết nối được backend. Hãy đảm bảo server backend đang chạy.'
        )
        return
      }

      await login(username.trim(), password)
      toast.success('Login successful')
      navigate('/dashboard', { replace: true })
    } catch (err) {
      // Axios interceptor already toasts many failures; we only add extra guidance here.
      if (!err?.response) {
        setFormError('Không thể đăng nhập. Kiểm tra kết nối backend và thử lại.')
        return
      }

      if (err.response?.status === 401) {
        setFormError('Sai username/password (hoặc DB chưa seed). Thử `admin / admin123`.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="app-page app-page--center">
      <div className="card" style={{ width: 420, maxWidth: '100%' }}>
        <div className="card__header">
          <div className="card__title">Login</div>
          <div className="muted">Library Management System</div>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          {formError ? <div className="form__error">{formError}</div> : null}
          <FormInput
            label="Username"
            name="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. admin"
            required
          />
          <FormInput
            label="Password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            required
          />

          <Button type="submit" className="form__submit" disabled={submitting}>
            {submitting ? 'Logging in...' : 'Login'}
          </Button>
        </form>
      </div>
    </div>
  )
}

