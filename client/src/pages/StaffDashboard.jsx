import { useEffect, useState } from 'react'
import API, { getErrorMessage } from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function StaffDashboard() {
  const { user } = useAuth()
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [togglingId, setTogglingId] = useState(null)

  // Define async function INSIDE useEffect to avoid setState warnings
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const { data } = await API.get('/api/staff/dashboard')
        setDashboard(data)
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load staff dashboard'))
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  const toggleAssignment = async (assignmentId) => {
    setTogglingId(assignmentId)
    try {
      await API.put(`/api/staff/assignments/${assignmentId}/toggle`)
      // Reload dashboard after toggle
      setLoading(true)
      const { data } = await API.get('/api/staff/dashboard')
      setDashboard(data)
      setError('')
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update assignment'))
    } finally {
      setTogglingId(null)
      setLoading(false)
    }
  }

  const formatDateTime = (iso) => {
    if (!iso) return '—'
    return new Date(iso).toLocaleString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-nust-blue"></div>
      </div>
    )
  }

  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}` || user?.username?.[0] || '?'

  // Manual refresh button handler
  const handleRefresh = async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await API.get('/api/staff/dashboard')
      setDashboard(data)
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load staff dashboard'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fade-in">
      {/* Welcome banner */}
      <section className="gradient-blue text-white py-4">
        <div className="container">
          <h2 className="fw-bold mb-1">Welcome, {user?.firstName || user?.username}!</h2>
          <p className="mb-0 opacity-75">Staff management dashboard — your daily assignments</p>
        </div>
      </section>

      <div className="container py-4">
        <div className="row g-4">
          {/* MAIN — Assignments */}
          <div className="col-lg-8">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h4 className="text-nust-blue fw-bold mb-0">
                <i className="fas fa-tasks me-2"></i>Your Assignments
              </h4>
              <button
                className="btn btn-sm btn-outline-nust"
                onClick={handleRefresh}
              >
                <i className="fas fa-redo me-1"></i>Refresh
              </button>
            </div>

            {error && (
              <div className="alert alert-danger d-flex justify-content-between align-items-center">
                <div><i className="fas fa-exclamation-circle me-2"></i>{error}</div>
                <button className="btn btn-sm btn-outline-danger" onClick={handleRefresh}>
                  <i className="fas fa-redo me-1"></i>Retry
                </button>
              </div>
            )}

            {dashboard?.upcomingAssignments && dashboard.upcomingAssignments.length === 0 ? (
              <div className="card text-center p-5">
                <i className="fas fa-check-circle fa-3x text-success mb-3"></i>
                <h5 className="text-muted">No Upcoming Assignments</h5>
                <p className="text-muted">You're all caught up!</p>
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {dashboard?.upcomingAssignments?.map(a => (
                  <div key={a._id} className="card card-hover">
                    <div className="card-body d-flex align-items-center flex-wrap gap-3">
                      <div
                        className={`d-flex align-items-center justify-content-center rounded-circle ${
                          a.isCompleted ? 'bg-success' : 'bg-warning'
                        }`}
                        style={{ width: 56, height: 56, color: 'white' }}
                      >
                        <i className={`fas ${a.isCompleted ? 'fa-check' : 'fa-clock'} fa-lg`}></i>
                      </div>
                      <div className="flex-grow-1">
                        <div className="fw-bold text-nust-blue text-capitalize">
                          {a.facility?.name || 'Facility'}
                        </div>
                        <div className="text-muted small">
                          <i className="fas fa-calendar me-1"></i>{formatDateTime(a.assignmentDate)}
                        </div>
                        {a.notes && (
                          <div className="text-muted small">
                            <i className="fas fa-sticky-note me-1"></i>{a.notes}
                          </div>
                        )}
                      </div>
                      <div className="d-flex flex-column align-items-end gap-2">
                        <span className={`badge ${a.isCompleted ? 'bg-success' : 'bg-warning text-dark'}`}>
                          {a.isCompleted ? 'Completed' : 'Pending'}
                        </span>
                        <button
                          className={`btn btn-sm ${
                            a.isCompleted ? 'btn-outline-success' : 'btn-nust'
                          }`}
                          onClick={() => toggleAssignment(a._id)}
                          disabled={togglingId === a._id}
                        >
                          <i className={`fas ${a.isCompleted ? 'fa-redo' : 'fa-check'} me-1`}></i>
                          {togglingId === a._id ? 'Updating...' : a.isCompleted ? 'Mark Pending' : 'Mark Done'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SIDEBAR */}
          <div className="col-lg-4">
            {/* Profile Card */}
            <div className="card mb-4">
              <div className="card-body text-center">
                <div
                  className="d-inline-flex align-items-center justify-content-center rounded-circle bg-nust-gold text-white fw-bold mb-3"
                  style={{ width: 60, height: 60, fontSize: '1.3rem' }}
                >
                  {initials}
                </div>
                <h5 className="text-nust-blue fw-bold mb-1">
                  {user?.firstName} {user?.lastName}
                </h5>
                <p className="text-muted small mb-3">Staff Member</p>
                <ul className="list-unstyled small mb-0">
                  <li className="mb-2 text-muted">
                    <i className="fas fa-envelope me-2"></i>{user?.email}
                  </li>
                  <li className="text-muted">
                    <i className="fas fa-phone me-2"></i>{user?.phoneNumber}
                  </li>
                </ul>
              </div>
            </div>

            {/* Assigned Facilities */}
            <div className="card mb-4">
              <div className="card-header bg-nust-blue text-white">
                <h6 className="mb-0 fw-bold">Assigned Facilities</h6>
              </div>
              <div className="card-body">
                {dashboard?.staff?.facilities && dashboard.staff.facilities.length > 0 ? (
                  <div className="d-flex flex-column gap-2">
                    {dashboard.staff.facilities.map(f => (
                      <div
                        key={f._id}
                        className="d-flex align-items-center gap-2 p-2 bg-light rounded"
                      >
                        <i className="fas fa-check-circle text-success"></i>
                        <span className="text-capitalize fw-bold">{f.name}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted text-center mb-0">No facilities assigned</p>
                )}
              </div>
            </div>

            {/* Today's Summary */}
            <div className="card">
              <div className="card-header bg-nust-gold text-white">
                <h6 className="mb-0 fw-bold">Today's Summary</h6>
              </div>
              <div className="card-body">
                <div className="mb-3 pb-3 border-bottom">
                  <small className="text-muted d-block">Total Assignments</small>
                  <strong className="text-nust-blue" style={{ fontSize: '1.3em' }}>
                    {dashboard?.upcomingAssignments?.length || 0}
                  </strong>
                </div>
                <div>
                  <small className="text-muted d-block">Completed</small>
                  <strong className="text-success" style={{ fontSize: '1.3em' }}>
                    {dashboard?.upcomingAssignments?.filter(a => a.isCompleted).length || 0}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}