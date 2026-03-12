import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../../components/Layout'
import ComplaintTable from '../../components/ComplaintTable'
import StatCard from '../../components/StatCard'
import LoadingSpinner from '../../components/LoadingSpinner'
import ErrorAlert from '../../components/ErrorAlert'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/axios'

const STATUS_OPTIONS = ['', 'Submitted', 'Under Review', 'In Progress', 'Resolved', 'Rejected']

export default function CitizenDashboard() {
  const { user } = useAuth()
  const [complaints, setComplaints] = useState([])
  const [total, setTotal]           = useState(0)
  const [page, setPage]             = useState(1)
  const [status, setStatus]         = useState('')
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState('')
  const LIMIT = 10

  const fetchComplaints = async () => {
    setLoading(true); setError('')
    try {
      const params = { page, limit: LIMIT }
      if (status) params.status = status
      const res = await api.get('/complaints/list.php', { params })
      setComplaints(res.data.data.complaints)
      setTotal(res.data.data.total)
    } catch {
      setError('Failed to load complaints. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchComplaints() }, [page, status])

  const byStatus = (s) => complaints.filter(c => c.status === s).length
  const totalPages = Math.ceil(total / LIMIT)

  return (
    <Layout>
      <div className="section-header">
        <div>
          <h1>My Complaints</h1>
          <p className="text-muted mt-8">Welcome, {user?.name}. Track your submitted grievances below.</p>
        </div>
        <Link to="/citizen/submit" className="btn btn--primary">+ Submit New Complaint</Link>
      </div>

      <div className="stats-grid">
        <StatCard label="Total Submitted"  value={total}      icon="📋" color="#003366" />
        <StatCard label="Under Review"     value={byStatus('Under Review')} icon="🔍" color="#e65100" />
        <StatCard label="In Progress"      value={byStatus('In Progress')}  icon="⚙️" color="#6a1b9a" />
        <StatCard label="Resolved"         value={byStatus('Resolved')}     icon="✅" color="#2e7d32" />
      </div>

      <div className="card">
        <div className="card__header">
          <span className="card__title">Complaint History</span>
        </div>

        <div className="filter-row">
          <div className="form-group">
            <label htmlFor="statusFilter">Filter by Status</label>
            <select id="statusFilter" value={status} onChange={e => { setStatus(e.target.value); setPage(1) }}>
              {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s || 'All Statuses'}</option>)}
            </select>
          </div>
          <button className="btn btn--outline" onClick={fetchComplaints}>Refresh</button>
        </div>

        <ErrorAlert message={error} onDismiss={() => setError('')} />
        {loading ? <LoadingSpinner /> : (
          <ComplaintTable complaints={complaints} basePath="/citizen/complaint" />
        )}

        {!loading && totalPages > 1 && (
          <div className="pagination">
            <span className="pagination__info">Showing {complaints.length} of {total}</span>
            <button className="btn btn--sm btn--outline" disabled={page === 1} onClick={() => setPage(p => p - 1)}>‹ Prev</button>
            <span style={{ fontSize: '0.8rem', color: 'var(--gov-text-muted)' }}>{page} / {totalPages}</span>
            <button className="btn btn--sm btn--outline" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next ›</button>
          </div>
        )}
      </div>
    </Layout>
  )
}
