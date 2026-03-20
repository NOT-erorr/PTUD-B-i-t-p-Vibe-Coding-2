import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { bookApi, borrowApi, readerApi } from '../api/index.js'
import Button from '../components/Button.jsx'
import Modal from '../components/Modal.jsx'

export default function BorrowReturnPage() {
  const [loading, setLoading] = useState(false)

  const [readers, setReaders] = useState([])
  const [titles, setTitles] = useState([])

  const [selectedReaderId, setSelectedReaderId] = useState('')
  const [selectedTitleId, setSelectedTitleId] = useState('')
  const [selectedCopyId, setSelectedCopyId] = useState('')

  const availableCopies = useMemo(() => {
    const title = titles.find((t) => String(t.id) === String(selectedTitleId))
    const copies = title?.copies ?? []
    return Array.isArray(copies)
      ? copies.filter((c) => c.status === 'AVAILABLE')
      : []
  }, [titles, selectedTitleId])

  const [activeBorrows, setActiveBorrows] = useState([])

  const [confirmReturn, setConfirmReturn] = useState({
    open: false,
    borrowId: null,
  })

  const fetchReaders = async () => {
    const { data } = await readerApi.getAll('')
    setReaders(Array.isArray(data) ? data : [])
  }

  const fetchTitles = async () => {
    const { data } = await bookApi.getTitles('')
    setTitles(Array.isArray(data) ? data : [])
  }

  const fetchActiveBorrows = async () => {
    const { data } = await borrowApi.getAll('ACTIVE')
    setActiveBorrows(Array.isArray(data) ? data : [])
  }

  useEffect(() => {
    let isMounted = true
    const load = async () => {
      try {
        await Promise.all([fetchReaders(), fetchTitles(), fetchActiveBorrows()])
      } catch {
        // Errors are handled globally by Axios interceptor
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    setLoading(true)
    load()
    return () => {
      isMounted = false
    }
  }, [])

  const handleBorrow = async (e) => {
    e.preventDefault()
    if (!selectedReaderId || !selectedCopyId) {
      toast.error('Please select reader and available copy')
      return
    }

    setLoading(true)
    try {
      await borrowApi.borrow({
        readerId: Number(selectedReaderId),
        copyId: Number(selectedCopyId),
      })
      toast.success('Borrowed successfully')
      setSelectedCopyId('')
      await fetchActiveBorrows()
      // Refresh titles to update copy statuses
      await fetchTitles()
    } catch {
      // Errors are handled globally by Axios interceptor
    } finally {
      setLoading(false)
    }
  }

  const handleReturn = async (borrowId) => {
    setConfirmReturn({ open: false, borrowId: null })
    if (!borrowId) return

    setLoading(true)
    try {
      await borrowApi.returnBook(borrowId, 'AVAILABLE')
      toast.success('Returned successfully')
      await fetchActiveBorrows()
      await fetchTitles()
    } catch {
      // Errors are handled globally by Axios interceptor
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <div className="page__title">Borrow / Return</div>
          <div className="muted">Borrow available copies and return active borrows.</div>
        </div>
      </div>

      <div className="grid grid--2">
        <section className="panel">
          <div className="panel__header">
            <div className="panel__title">Borrow a Book</div>
            <div className="muted">Select reader and an available copy.</div>
          </div>

          <form className="form" onSubmit={handleBorrow}>
            <label className="field">
              <span className="field__label">Reader</span>
              <select
                className="field__control"
                value={selectedReaderId}
                onChange={(e) => setSelectedReaderId(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select reader
                </option>
                {readers.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.fullName} ({r.className})
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="field__label">Book Title</span>
              <select
                className="field__control"
                value={selectedTitleId}
                onChange={(e) => {
                  setSelectedTitleId(e.target.value)
                  setSelectedCopyId('')
                }}
                required
              >
                <option value="" disabled>
                  Select title
                </option>
                {titles.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} - {t.author}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="field__label">Available Copies</span>
              <select
                className="field__control"
                value={selectedCopyId}
                onChange={(e) => setSelectedCopyId(e.target.value)}
                required
                disabled={!selectedTitleId}
              >
                <option value="" disabled>
                  Select copy
                </option>
                {availableCopies.map((c) => (
                  <option key={c.id} value={c.id}>
                    Copy #{c.id}
                  </option>
                ))}
                {selectedTitleId && availableCopies.length === 0 ? (
                  <option value="" disabled>
                    No available copies
                  </option>
                ) : null}
              </select>
            </label>

            <Button type="submit" disabled={loading} className="form__submit">
              {loading ? 'Processing...' : 'Borrow'}
            </Button>
          </form>
        </section>

        <section className="panel">
          <div className="panel__header">
            <div className="panel__title">Return Active Borrows</div>
            <div className="muted">Return the borrowed copies.</div>
          </div>

          {activeBorrows.length === 0 ? (
            <div className="muted">No active borrows.</div>
          ) : (
            <div className="list">
              {activeBorrows.map((b) => (
                <div key={b.id} className="list-item">
                  <div className="list-item__main">
                    <div className="list-item__title">
                      {b.copy?.bookTitle?.name} <span className="muted">·</span>{' '}
                      Copy #{b.copyId}
                    </div>
                    <div className="list-item__sub">
                      Borrower: {b.reader?.fullName} · Librarian:{' '}
                      {b.librarian?.fullName}
                    </div>
                    <div className="list-item__sub muted">
                      Borrowed at:{' '}
                      {b.borrowDate ? new Date(b.borrowDate).toLocaleString() : ''}
                    </div>
                  </div>
                  <div className="list-item__actions">
                    <Button
                      variant="danger"
                      disabled={loading}
                      onClick={() =>
                        setConfirmReturn({ open: true, borrowId: b.id })
                      }
                    >
                      Return
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <Modal
        isOpen={confirmReturn.open}
        title="Confirm Return"
        onClose={() => setConfirmReturn({ open: false, borrowId: null })}
        footer={
          <div className="modal__footer-actions">
            <Button
              variant="secondary"
              disabled={loading}
              onClick={() => setConfirmReturn({ open: false, borrowId: null })}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={loading}
              onClick={() => handleReturn(confirmReturn.borrowId)}
            >
              {loading ? 'Returning...' : 'Return'}
            </Button>
          </div>
        }
      >
        <div className="muted">This will mark the borrow record as returned.</div>
      </Modal>
    </div>
  )
}

