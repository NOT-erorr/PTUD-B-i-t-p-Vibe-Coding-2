import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { bookApi } from '../api/index.js'
import Button from '../components/Button.jsx'
import FormInput from '../components/FormInput.jsx'
import Modal from '../components/Modal.jsx'
import Table from '../components/Table.jsx'

function safeToNumber(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

export default function BooksPage() {
  const [titles, setTitles] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)

  const [search, setSearch] = useState('')

  const [isTitleModalOpen, setIsTitleModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState('create') // create | edit
  const [editingId, setEditingId] = useState(null)

  const [copiesModalOpen, setCopiesModalOpen] = useState(false)
  const [copiesTitle, setCopiesTitle] = useState(null)

  const [form, setForm] = useState({
    name: '',
    author: '',
    publisher: '',
    pages: '',
    size: '',
    categoryId: '',
  })

  const fetchCategories = async () => {
    try {
      const { data } = await bookApi.getCategories()
      setCategories(Array.isArray(data) ? data : [])
    } catch {
      // Errors are handled globally by Axios interceptor
    }
  }

  const fetchTitles = async (searchText = '') => {
    setLoading(true)
    try {
      const { data } = await bookApi.getTitles(searchText)
      setTitles(Array.isArray(data) ? data : [])
    } catch {
      // Errors are handled globally by Axios interceptor
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
    fetchTitles()
  }, [])

  useEffect(() => {
    const t = window.setTimeout(() => {
      fetchTitles(search)
    }, 300)
    return () => window.clearTimeout(t)
  }, [search])

  const openCreate = () => {
    setModalMode('create')
    setEditingId(null)
    setForm({
      name: '',
      author: '',
      publisher: '',
      pages: '',
      size: '',
      categoryId: categories[0]?.id ?? '',
    })
    setIsTitleModalOpen(true)
  }

  const openEdit = (title) => {
    setModalMode('edit')
    setEditingId(title.id)
    setForm({
      name: title.name ?? '',
      author: title.author ?? '',
      publisher: title.publisher ?? '',
      pages: String(title.pages ?? ''),
      size: title.size ?? '',
      categoryId: title.categoryId ?? title.category?.id ?? '',
    })
    setIsTitleModalOpen(true)
  }

  const openCopies = async (title) => {
    try {
      const { data } = await bookApi.getTitleById(title.id)
      setCopiesTitle(data)
      setCopiesModalOpen(true)
    } catch {
      // Errors are handled globally by Axios interceptor
    }
  }

  const handleDelete = async (id) => {
    const ok = window.confirm('Delete this book title?')
    if (!ok) return

    setLoading(true)
    try {
      await bookApi.deleteTitle(id)
      toast.success('Book deleted')
      await fetchTitles(search)
    } catch {
      // Errors are handled globally by Axios interceptor
    } finally {
      setLoading(false)
    }
  }

  const saveTitle = async () => {
    setLoading(true)
    try {
      const payload = {
        name: form.name.trim(),
        author: form.author.trim(),
        publisher: form.publisher.trim(),
        pages: safeToNumber(form.pages),
        size: form.size.trim() || undefined,
        categoryId: safeToNumber(form.categoryId),
      }

      if (modalMode === 'create') {
        await bookApi.createTitle(payload)
        toast.success('Book created')
      } else {
        await bookApi.updateTitle(editingId, payload)
        toast.success('Book updated')
      }

      setIsTitleModalOpen(false)
      await fetchTitles(search)
    } catch {
      // Errors are handled globally by Axios interceptor
    } finally {
      setLoading(false)
    }
  }

  const titleColumns = [
    { header: 'Title', accessor: 'name' },
    { header: 'Author', accessor: 'author' },
    { header: 'Publisher', accessor: 'publisher' },
    { header: 'Pages', accessor: 'pages' },
    {
      header: 'Category',
      accessor: 'category',
      render: (value) => value?.name ?? '',
    },
    {
      header: 'Copies',
      accessor: 'copies',
      render: (value) => (Array.isArray(value) ? value.length : 0),
    },
    {
      header: 'Actions',
      accessor: '_actions',
      render: (_, row) => (
        <div className="row-actions">
          <Button
            variant="ghost"
            onClick={() => openCopies(row)}
            className="row-actions__btn"
          >
            View copies
          </Button>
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

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <div className="page__title">Books</div>
          <div className="muted">Manage titles and browse copies.</div>
        </div>
        <div className="page__actions">
          <Button onClick={openCreate}>Add Book</Button>
        </div>
      </div>

      <div className="toolbar">
        <input
          className="input"
          placeholder="Search books by name or author..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading && titles.length === 0 ? (
        <div className="app-page app-page--center">
          <div className="spinner" aria-label="Loading" />
          <div className="muted">Loading books...</div>
        </div>
      ) : (
        <Table columns={titleColumns} rows={titles} rowKey="id" />
      )}

      <Modal
        isOpen={isTitleModalOpen}
        title={modalMode === 'create' ? 'Add Book' : 'Edit Book'}
        onClose={() => setIsTitleModalOpen(false)}
        footer={
          <div className="modal__footer-actions">
            <Button
              variant="secondary"
              onClick={() => setIsTitleModalOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={saveTitle}
              disabled={loading}
              className="form__submit"
            >
              {loading ? 'Saving...' : 'Save'}
            </Button>
          </div>
        }
      >
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault()
            saveTitle()
          }}
        >
          <FormInput
            label="Name"
            name="name"
            value={form.name}
            onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
            required
          />
          <FormInput
            label="Author"
            name="author"
            value={form.author}
            onChange={(e) => setForm((s) => ({ ...s, author: e.target.value }))}
            required
          />
          <FormInput
            label="Publisher"
            name="publisher"
            value={form.publisher}
            onChange={(e) =>
              setForm((s) => ({ ...s, publisher: e.target.value }))
            }
            required
          />
          <label className="field">
            <span className="field__label">Pages</span>
            <input
              className="field__control"
              type="number"
              name="pages"
              value={form.pages}
              onChange={(e) => setForm((s) => ({ ...s, pages: e.target.value }))}
              required
              min={1}
            />
          </label>
          <FormInput
            label="Size (optional)"
            name="size"
            value={form.size}
            onChange={(e) => setForm((s) => ({ ...s, size: e.target.value }))}
            placeholder="e.g. 20cm"
          />
          <label className="field">
            <span className="field__label">Category</span>
            <select
              className="field__control"
              name="categoryId"
              value={form.categoryId}
              onChange={(e) =>
                setForm((s) => ({ ...s, categoryId: e.target.value }))
              }
              required
            >
              <option value="" disabled>
                Select category
              </option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </form>
      </Modal>

      <Modal
        isOpen={copiesModalOpen}
        title="Book Copies"
        onClose={() => setCopiesModalOpen(false)}
        footer={
          <div className="modal__footer-actions">
            <Button variant="secondary" onClick={() => setCopiesModalOpen(false)}>
              Close
            </Button>
          </div>
        }
      >
        {copiesTitle ? (
          <div className="copies">
            <div className="copies__meta">
              <div className="copies__name">{copiesTitle.name}</div>
              <div className="muted">
                {copiesTitle.author} · {copiesTitle.category?.name}
              </div>
            </div>

            <div className="copies__list">
              {Array.isArray(copiesTitle.copies) && copiesTitle.copies.length ? (
                copiesTitle.copies.map((copy) => (
                  <div key={copy.id} className="copy-card">
                    <div className="copy-card__row">
                      <div className="copy-card__label">Copy ID</div>
                      <div>{copy.id}</div>
                    </div>
                    <div className="copy-card__row">
                      <div className="copy-card__label">Status</div>
                      <div className="pill">{copy.status}</div>
                    </div>
                    <div className="copy-card__row">
                      <div className="copy-card__label">Borrower</div>
                      <div>
                        {Array.isArray(copy.borrowRecords) && copy.borrowRecords.length
                          ? copy.borrowRecords[0]?.reader?.fullName
                          : 'Available'}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="muted">No copies found.</div>
              )}
            </div>
          </div>
        ) : (
          <div className="muted">Loading...</div>
        )}
      </Modal>
    </div>
  )
}

