import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { readerApi } from '../api/index.js'
import Button from '../components/Button.jsx'
import FormInput from '../components/FormInput.jsx'
import Modal from '../components/Modal.jsx'
import Table from '../components/Table.jsx'

function toDateInputValue(dob) {
  if (!dob) return ''
  const d = new Date(dob)
  if (Number.isNaN(d.getTime())) return ''
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

export default function ReadersPage() {
  const [readers, setReaders] = useState([])
  const [loading, setLoading] = useState(false)

  const [search, setSearch] = useState('')

  const [isReaderModalOpen, setIsReaderModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState('create') // create | edit
  const [editingId, setEditingId] = useState(null)

  const [form, setForm] = useState({
    fullName: '',
    className: '',
    dob: '',
    gender: 'MALE',
  })

  const columns = [
    { header: 'Full Name', accessor: 'fullName' },
    { header: 'Class', accessor: 'className' },
    {
      header: 'DOB',
      accessor: 'dob',
      render: (value) => (value ? toDateInputValue(value) : ''),
    },
    { header: 'Gender', accessor: 'gender' },
    {
      header: 'Active',
      accessor: 'borrowRecords',
      render: (value) => (value?.length ? value.length : 0),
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

  const fetchReaders = async (searchText = '') => {
    setLoading(true)
    try {
      const { data } = await readerApi.getAll(searchText)
      setReaders(Array.isArray(data) ? data : [])
    } catch {
      // Errors are handled globally by Axios interceptor
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReaders()
  }, [])

  useEffect(() => {
    const t = window.setTimeout(() => {
      fetchReaders(search)
    }, 300)
    return () => window.clearTimeout(t)
  }, [search])

  const openCreate = () => {
    setModalMode('create')
    setEditingId(null)
    setForm({
      fullName: '',
      className: '',
      dob: '',
      gender: 'MALE',
    })
    setIsReaderModalOpen(true)
  }

  const openEdit = (reader) => {
    setModalMode('edit')
    setEditingId(reader.id)
    setForm({
      fullName: reader.fullName ?? '',
      className: reader.className ?? '',
      dob: toDateInputValue(reader.dob),
      gender: reader.gender ?? 'MALE',
    })
    setIsReaderModalOpen(true)
  }

  const handleDelete = async (id) => {
    const ok = window.confirm('Delete this reader?')
    if (!ok) return

    setLoading(true)
    try {
      await readerApi.delete(id)
      toast.success('Reader deleted')
      await fetchReaders(search)
    } catch {
      // Errors are handled globally by Axios interceptor
    } finally {
      setLoading(false)
    }
  }

  const saveReader = async () => {
    setLoading(true)
    try {
      if (modalMode === 'create') {
        await readerApi.create(form)
        toast.success('Reader created')
      } else {
        await readerApi.update(editingId, form)
        toast.success('Reader updated')
      }
      setIsReaderModalOpen(false)
      await fetchReaders(search)
    } catch {
      // Errors are handled globally by Axios interceptor
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    await saveReader()
  }

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <div className="page__title">Readers</div>
          <div className="muted">Create, edit, and manage readers.</div>
        </div>
        <div className="page__actions">
          <Button onClick={openCreate}>Add Reader</Button>
        </div>
      </div>

      <div className="toolbar">
        <input
          className="input"
          placeholder="Search readers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading && readers.length === 0 ? (
        <div className="app-page app-page--center">
          <div className="spinner" aria-label="Loading" />
          <div className="muted">Loading readers...</div>
        </div>
      ) : (
        <Table
          columns={columns}
          rows={readers}
          rowKey="id"
        />
      )}

      <Modal
        isOpen={isReaderModalOpen}
        title={modalMode === 'create' ? 'Add Reader' : 'Edit Reader'}
        onClose={() => setIsReaderModalOpen(false)}
        footer={
          <div className="modal__footer-actions">
            <Button
              variant="secondary"
              onClick={() => setIsReaderModalOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={saveReader}
              disabled={loading}
              className="form__submit"
            >
              {loading ? 'Saving...' : 'Save'}
            </Button>
          </div>
        }
      >
        <form onSubmit={handleSubmit} className="form">
          <FormInput
            label="Full Name"
            name="fullName"
            value={form.fullName}
            onChange={(e) => setForm((s) => ({ ...s, fullName: e.target.value }))}
            required
          />
          <FormInput
            label="Class"
            name="className"
            value={form.className}
            onChange={(e) => setForm((s) => ({ ...s, className: e.target.value }))}
            required
          />
          <label className="field">
            <span className="field__label">Date of Birth</span>
            <input
              className="field__control"
              type="date"
              name="dob"
              value={form.dob}
              onChange={(e) => setForm((s) => ({ ...s, dob: e.target.value }))}
              required
            />
          </label>
          <label className="field">
            <span className="field__label">Gender</span>
            <select
              className="field__control"
              name="gender"
              value={form.gender}
              onChange={(e) => setForm((s) => ({ ...s, gender: e.target.value }))}
            >
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </label>
        </form>
      </Modal>
    </div>
  )
}

