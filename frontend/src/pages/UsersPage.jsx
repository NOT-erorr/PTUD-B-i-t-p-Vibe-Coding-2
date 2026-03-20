import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { userApi } from '../api/index.js'
import Button from '../components/Button.jsx'
import Modal from '../components/Modal.jsx'
import Table from '../components/Table.jsx'
import FormInput from '../components/FormInput.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function UsersPage() {
  const { isAdmin } = useAuth()

  const [loading, setLoading] = useState(false)
  const [users, setUsers] = useState([])

  const [isUserModalOpen, setIsUserModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState('create') // create | edit
  const [editingId, setEditingId] = useState(null)

  const [form, setForm] = useState({
    username: '',
    password: '',
    fullName: '',
    role: 'LIBRARIAN',
  })

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const { data } = await userApi.getAll()
      setUsers(Array.isArray(data) ? data : [])
    } catch {
      // Errors are handled globally by Axios interceptor
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!isAdmin) return
    fetchUsers()
  }, [isAdmin])

  const openCreate = () => {
    setModalMode('create')
    setEditingId(null)
    setForm({
      username: '',
      password: '',
      fullName: '',
      role: 'LIBRARIAN',
    })
    setIsUserModalOpen(true)
  }

  const openEdit = (user) => {
    setModalMode('edit')
    setEditingId(user.id)
    setForm({
      username: user.username ?? '',
      password: '',
      fullName: user.fullName ?? '',
      role: user.role ?? 'LIBRARIAN',
    })
    setIsUserModalOpen(true)
  }

  const handleDelete = async (id) => {
    const ok = window.confirm('Delete this librarian?')
    if (!ok) return

    setLoading(true)
    try {
      await userApi.delete(id)
      toast.success('User deleted')
      await fetchUsers()
    } catch {
      // Errors are handled globally by Axios interceptor
    } finally {
      setLoading(false)
    }
  }

  const saveUser = async () => {
    setLoading(true)
    try {
      const payload = {
        username: form.username.trim(),
        fullName: form.fullName.trim(),
        role: form.role,
      }

      if (modalMode === 'create') {
        payload.password = form.password
      } else if (form.password.trim()) {
        payload.password = form.password.trim()
      }

      if (modalMode === 'create') {
        await userApi.create(payload)
        toast.success('Librarian created')
      } else {
        await userApi.update(editingId, payload)
        toast.success('User updated')
      }

      setIsUserModalOpen(false)
      await fetchUsers()
    } catch {
      // Errors are handled globally by Axios interceptor
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    { header: 'Username', accessor: 'username' },
    { header: 'Full Name', accessor: 'fullName' },
    {
      header: 'Role',
      accessor: 'role',
      render: (value) => value ?? '',
    },
    {
      header: 'Actions',
      accessor: '_actions',
      render: (_, row) => (
        <div className="row-actions">
          <Button
            variant="secondary"
            onClick={() => openEdit(row)}
            className="row-actions__btn"
          >
            Edit
          </Button>
          <Button
            variant="danger"
            onClick={() => handleDelete(row.id)}
            className="row-actions__btn"
            disabled={loading}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ]

  if (!isAdmin) {
    return (
      <div className="page">
        <div className="page__header">
          <div>
            <div className="page__title">Users</div>
            <div className="muted">Admin access required.</div>
          </div>
        </div>
        <div className="app-page app-page--center">
          <div className="muted">You do not have permission to manage librarians.</div>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <div className="page__title">Users</div>
          <div className="muted">Manage librarians (admin only).</div>
        </div>
        <div className="page__actions">
          <Button onClick={openCreate} disabled={loading}>
            Add Librarian
          </Button>
        </div>
      </div>

      {loading && users.length === 0 ? (
        <div className="app-page app-page--center">
          <div className="spinner" aria-label="Loading" />
          <div className="muted">Loading users...</div>
        </div>
      ) : (
        <Table columns={columns} rows={users} rowKey="id" />
      )}

      <Modal
        isOpen={isUserModalOpen}
        title={modalMode === 'create' ? 'Add Librarian' : 'Edit Librarian'}
        onClose={() => setIsUserModalOpen(false)}
        footer={
          <div className="modal__footer-actions">
            <Button
              variant="secondary"
              onClick={() => setIsUserModalOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={saveUser}
              disabled={loading}
              className="form__submit"
            >
              {loading ? 'Saving...' : 'Save'}
            </Button>
          </div>
        }
      >
        <form className="form" onSubmit={(e) => e.preventDefault()}>
          <FormInput
            label="Username"
            name="username"
            value={form.username}
            onChange={(e) => setForm((s) => ({ ...s, username: e.target.value }))}
            required
          />
          <FormInput
            label="Full Name"
            name="fullName"
            value={form.fullName}
            onChange={(e) => setForm((s) => ({ ...s, fullName: e.target.value }))}
            required
          />
          <FormInput
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))}
            placeholder={modalMode === 'create' ? 'Set password' : 'Leave blank to keep'}
            required={modalMode === 'create'}
          />
          <label className="field">
            <span className="field__label">Role</span>
            <select
              className="field__control"
              name="role"
              value={form.role}
              onChange={(e) => setForm((s) => ({ ...s, role: e.target.value }))}
            >
              <option value="LIBRARIAN">LIBRARIAN</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </label>
        </form>
      </Modal>
    </div>
  )
}

