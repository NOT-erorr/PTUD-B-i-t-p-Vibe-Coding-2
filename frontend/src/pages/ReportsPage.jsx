import { useEffect, useMemo, useState } from 'react'
import { reportApi } from '../api/index.js'
import Table from '../components/Table.jsx'
import Button from '../components/Button.jsx'

export default function ReportsPage() {
  const [topBorrowed, setTopBorrowed] = useState([])
  const [unreturned, setUnreturned] = useState([])
  const [loading, setLoading] = useState(true)
  const [limit, setLimit] = useState(10)
  const [refreshTick, setRefreshTick] = useState(0)

  const columnsTop = useMemo(
    () => [
      { header: 'Book Title', accessor: 'bookTitle' },
      { header: 'Author', accessor: 'author' },
      { header: 'Category', accessor: 'category' },
      { header: 'Total Borrows', accessor: 'totalBorrows' },
    ],
    []
  )

  useEffect(() => {
    let isMounted = true
    const load = async () => {
      setLoading(true)
      try {
        const [topRes, unreturnedRes] = await Promise.all([
          reportApi.getTopBorrowed(limit),
          reportApi.getUnreturned(),
        ])
        if (!isMounted) return
        setTopBorrowed(Array.isArray(topRes.data) ? topRes.data : [])
        setUnreturned(
          Array.isArray(unreturnedRes.data) ? unreturnedRes.data : []
        )
      } catch {
        // Errors are handled globally by Axios interceptor
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    load()
    return () => {
      isMounted = false
    }
  }, [limit, refreshTick])

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <div className="page__title">Reports</div>
          <div className="muted">Top borrowed books and unreturned (overdue) readers.</div>
        </div>
        <div className="page__actions">
          <div className="limit-control">
            <input
              className="input input--sm"
              type="number"
              min={1}
              max={50}
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
            />
            <Button
              variant="ghost"
              onClick={() => setRefreshTick((t) => t + 1)}
              disabled={loading}
            >
              Refresh
            </Button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="app-page app-page--center">
          <div className="spinner" aria-label="Loading" />
          <div className="muted">Loading reports...</div>
        </div>
      ) : (
        <div className="grid grid--2">
          <section className="panel">
            <div className="panel__header">
              <div className="panel__title">Top Borrowed Books</div>
              <div className="muted">Most borrowed titles.</div>
            </div>
            <Table columns={columnsTop} rows={topBorrowed} rowKey="bookTitle" />
          </section>

          <section className="panel">
            <div className="panel__header">
              <div className="panel__title">Overdue Readers</div>
              <div className="muted">Readers with active borrows.</div>
            </div>

            {unreturned.length === 0 ? (
              <div className="muted">No unreturned books.</div>
            ) : (
              <div className="list">
                {unreturned.map((b) => (
                  <div key={b.id} className="list-item">
                    <div className="list-item__main">
                      <div className="list-item__title">
                        {b.reader?.fullName} <span className="muted">·</span>{' '}
                        {b.copy?.bookTitle?.name}
                      </div>
                      <div className="list-item__sub muted">
                        Borrowed at:{' '}
                        {b.borrowDate ? new Date(b.borrowDate).toLocaleString() : ''}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

