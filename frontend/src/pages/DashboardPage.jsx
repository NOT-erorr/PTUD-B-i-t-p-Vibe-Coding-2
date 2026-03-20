import { useEffect, useState } from 'react'
import { reportApi } from '../api/index.js'
import Button from '../components/Button.jsx'

function StatCard({ title, value }) {
  return (
    <div className="stat">
      <div className="stat__title">{title}</div>
      <div className="stat__value">{value}</div>
    </div>
  )
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    const load = async () => {
      try {
        const { data } = await reportApi.getDashboard()
        if (isMounted) setStats(data)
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
  }, [])

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <div className="page__title">Dashboard</div>
          <div className="muted">Library overview at a glance.</div>
        </div>
        <Button
          variant="ghost"
          onClick={() => window.location.reload()}
          disabled={loading}
        >
          Refresh
        </Button>
      </div>

      {loading ? (
        <div className="app-page app-page--center">
          <div className="spinner" aria-label="Loading" />
          <div className="muted">Loading dashboard...</div>
        </div>
      ) : (
        <div className="grid grid--stats">
          <StatCard title="Total Books" value={stats?.totalBooks ?? 0} />
          <StatCard title="Total Copies" value={stats?.totalCopies ?? 0} />
          <StatCard title="Available Copies" value={stats?.availableCopies ?? 0} />
          <StatCard title="Total Readers" value={stats?.totalReaders ?? 0} />
          <StatCard title="Active Borrows" value={stats?.activeBorrows ?? 0} />
          <StatCard title="Total Borrows" value={stats?.totalBorrows ?? 0} />
        </div>
      )}
    </div>
  )
}

