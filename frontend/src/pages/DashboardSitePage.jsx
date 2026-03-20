import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { reportApi } from '../api/index.js'

function StatCard({ label, value, hint }) {
  return (
    <div className="dashsite-stat">
      <div className="dashsite-stat__label">{label}</div>
      <div className="dashsite-stat__value">{value}</div>
      <div className="dashsite-stat__hint">{hint}</div>
    </div>
  )
}

function MiniBarChart({ data }) {
  const maxValue = useMemo(() => {
    if (!Array.isArray(data) || !data.length) return 1
    return Math.max(...data.map((item) => item.totalBorrowed || 0), 1)
  }, [data])

  if (!Array.isArray(data) || data.length === 0) {
    return <div className="muted">No borrowing data yet.</div>
  }

  return (
    <div className="dashsite-chart">
      {data.map((item) => {
        const count = item.totalBorrowed || 0
        const widthPct = Math.max(8, Math.round((count / maxValue) * 100))

        return (
          <div key={item.bookTitle} className="dashsite-chart__row">
            <div className="dashsite-chart__name">{item.bookTitle}</div>
            <div className="dashsite-chart__track">
              <div
                className="dashsite-chart__bar"
                style={{ width: `${widthPct}%` }}
                aria-label={`${item.bookTitle} ${count} borrows`}
              />
            </div>
            <div className="dashsite-chart__value">{count}</div>
          </div>
        )
      })}
    </div>
  )
}

export default function DashboardSitePage() {
  const [loading, setLoading] = useState(true)
  const [dashboard, setDashboard] = useState(null)
  const [topBorrowed, setTopBorrowed] = useState([])
  const [unreturned, setUnreturned] = useState([])

  useEffect(() => {
    let active = true

    const load = async () => {
      setLoading(true)
      try {
        const [dashboardRes, topRes, unreturnedRes] = await Promise.all([
          reportApi.getDashboard(),
          reportApi.getTopBorrowed(6),
          reportApi.getUnreturned(),
        ])

        if (!active) return

        setDashboard(dashboardRes?.data || null)
        setTopBorrowed(topRes?.data || [])
        setUnreturned(unreturnedRes?.data || [])
      } catch {
        // Axios interceptor already handles API error notifications.
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="page dashboardsite">
      <section className="dashsite-hero">
        <div>
          <div className="page__title">Dashboard Site</div>
          <div className="muted">
            Real-time overview for library activity and circulation.
          </div>
        </div>

        <div className="dashsite-hero__actions">
          <Link to="/borrow" className="btn btn--primary">
            New Borrow
          </Link>
          <Link to="/reports" className="btn btn--secondary">
            Open Reports
          </Link>
        </div>
      </section>

      {loading ? (
        <div className="app-page app-page--center">
          <div className="spinner" aria-label="Loading" />
          <div className="muted">Loading dashboard site...</div>
        </div>
      ) : (
        <>
          <section className="dashsite-grid">
            <StatCard
              label="Books"
              value={dashboard?.totalBooks ?? 0}
              hint="Total titles in catalog"
            />
            <StatCard
              label="Copies"
              value={dashboard?.totalCopies ?? 0}
              hint="Total physical copies"
            />
            <StatCard
              label="Available"
              value={dashboard?.availableCopies ?? 0}
              hint="Ready to borrow now"
            />
            <StatCard
              label="Readers"
              value={dashboard?.totalReaders ?? 0}
              hint="Registered readers"
            />
            <StatCard
              label="Active Borrows"
              value={dashboard?.activeBorrows ?? 0}
              hint="Books currently borrowed"
            />
            <StatCard
              label="Total Borrows"
              value={dashboard?.totalBorrows ?? 0}
              hint="All-time borrowing count"
            />
          </section>

          <section className="dashsite-panels">
            <div className="panel">
              <div className="panel__header">
                <div className="panel__title">Top Borrowed Books</div>
                <div className="muted">Top 6 by borrowing count</div>
              </div>
              <MiniBarChart data={topBorrowed} />
            </div>

            <div className="panel">
              <div className="panel__header">
                <div className="panel__title">Unreturned Books</div>
                <div className="muted">Active borrow records</div>
              </div>

              <div className="dashsite-list">
                {Array.isArray(unreturned) && unreturned.length > 0 ? (
                  unreturned.slice(0, 8).map((item) => (
                    <div className="dashsite-list__item" key={item.id}>
                      <div className="dashsite-list__title">
                        {item.copy?.title?.name || 'Unknown Title'}
                      </div>
                      <div className="dashsite-list__sub">
                        Reader: {item.reader?.fullName || 'Unknown'}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="muted">No unreturned books.</div>
                )}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
