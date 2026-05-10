import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import API, { getErrorMessage } from '../api/axios'
import { useAuth } from '../context/AuthContext'

// Map facility name -> icon. Falls back to a generic icon if unknown.
const FACILITY_ICONS = {
  swimming: 'fa-swimming-pool',
  pool: 'fa-swimming-pool',
  gym: 'fa-dumbbell',
  bowling: 'fa-bowling-ball',
  badminton: 'fa-shuttlecock',
  'table tennis': 'fa-table-tennis-paddle-ball',
  squash: 'fa-square',
}

const iconForFacility = (name = '') => {
  const key = name.toLowerCase()
  return FACILITY_ICONS[key] || 'fa-running'
}

const formatDateTime = (iso) => {
  if (!iso) return '—'
  return new Date(iso).toLocaleString(undefined, {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: 'numeric', minute: '2-digit',
  })
}

export default function Dashboard() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancellingId, setCancellingId] = useState(null)

  const loadBookings = async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await API.get('/bookings/my')
      setBookings(Array.isArray(data) ? data : data.bookings || [])
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load your bookings.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadBookings() }, [])

  const onCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return
    setCancellingId(id)
    try {
      await API.put(`/bookings/${id}/cancel`)
      // Optimistic refresh — easiest correctness win
      await loadBookings()
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to cancel booking.'))
    } finally {
      setCancellingId(null)
    }
  }

  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}` || user?.username?.[0] || '?'

  // Split bookings into upcoming (slot hasn't ended yet) vs past.
  // A booking's slot runs from `timing` for 1 hour, so it's "upcoming" while
  // timing + 1h is still in the future.
  const now = Date.now()
  const slotEnd = (b) => new Date(b.timing).getTime() + 60 * 60 * 1000
  const upcomingBookings = bookings.filter(
    (b) => b.status !== 'cancelled' && b.status !== 'completed' && slotEnd(b) > now
  )
  const pastBookings = bookings.filter(
    (b) => b.status === 'completed' || (b.status !== 'cancelled' && slotEnd(b) <= now)
  )

  return (
    <div className="fade-in">
      {/* Welcome banner */}
      <section className="gradient-blue text-white py-4">
        <div className="container">
          <h2 className="fw-bold mb-1">Welcome, {user?.firstName || user?.username}!</h2>
          <p className="mb-0 opacity-75">Here&apos;s a quick look at your bookings and account.</p>
        </div>
      </section>

      <div className="container py-4">
        <div className="row g-4">
          {/* MAIN — Upcoming bookings */}
          <div className="col-lg-8">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h4 className="text-nust-blue fw-bold mb-0">
                <i className="fas fa-calendar-check me-2"></i>Your Upcoming Bookings
              </h4>
              <Link to="/booking" className="btn btn-sm btn-nust">
                <i className="fas fa-plus me-1"></i>New Booking
              </Link>
            </div>

            {error && (
              <div className="alert alert-danger d-flex justify-content-between align-items-center">
                <div><i className="fas fa-exclamation-circle me-2"></i>{error}</div>
                <button className="btn btn-sm btn-outline-danger" onClick={loadBookings}>
                  <i className="fas fa-redo me-1"></i>Retry
                </button>
              </div>
            )}

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-nust-blue"></div>
              </div>
            ) : upcomingBookings.length === 0 ? (
              <div className="card text-center p-5">
                <i className="fas fa-calendar-xmark fa-3x text-muted mb-3"></i>
                <h5 className="text-muted">No upcoming bookings</h5>
                <p className="text-muted mb-3">Book a facility to get started.</p>
                <div>
                  <Link to="/booking" className="btn btn-nust">
                    <i className="fas fa-plus me-1"></i>Book a Facility
                  </Link>
                </div>
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {upcomingBookings.map((b) => {
                  const facilityName = b.facility?.name || b.facilityName || 'Facility'
                  const status = (b.status || 'pending').toLowerCase()
                  const isWalkIn = b.isWalkIn || b.walkIn
                  return (
                    <div key={b._id || b.id} className="card card-hover">
                      <div className="card-body d-flex align-items-center flex-wrap gap-3">
                        <div
                          className="d-flex align-items-center justify-content-center bg-light rounded-circle"
                          style={{ width: 56, height: 56 }}
                        >
                          <i className={`fas ${iconForFacility(facilityName)} fa-lg text-nust-blue`}></i>
                        </div>
                        <div className="flex-grow-1">
                          <div className="fw-bold text-nust-blue text-capitalize">{facilityName}</div>
                          <div className="text-muted small">
                            <i className="fas fa-clock me-1"></i>{formatDateTime(b.timing)}
                          </div>
                          {b.numberOfPlayers ? (
                            <div className="text-muted small">
                              <i className="fas fa-users me-1"></i>{b.numberOfPlayers} player(s)
                            </div>
                          ) : null}
                        </div>
                        <div className="d-flex flex-column align-items-end gap-1">
                          <span className={`badge ${status === 'confirmed' ? 'bg-success' : status === 'cancelled' ? 'bg-secondary' : 'bg-warning text-dark'}`}>
                            {status}
                          </span>
                          <span className="badge bg-light text-dark border">
                            {isWalkIn ? 'Walk-in' : 'Online'}
                          </span>
                          {status !== 'cancelled' && (
                            <button
                              className="btn btn-sm btn-outline-danger mt-1"
                              onClick={() => onCancel(b._id || b.id)}
                              disabled={cancellingId === (b._id || b.id)}
                            >
                              {cancellingId === (b._id || b.id) ? 'Cancelling...' : 'Cancel'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Past bookings (completed / expired slots) */}
            {!loading && pastBookings.length > 0 && (
              <>
                <h5 className="text-muted fw-bold mt-5 mb-3">
                  <i className="fas fa-clock-rotate-left me-2"></i>Past Bookings
                </h5>
                <div className="d-flex flex-column gap-2">
                  {pastBookings.slice(0, 5).map((b) => {
                    const facilityName = b.facility?.name || 'Facility'
                    return (
                      <div key={b._id} className="card opacity-75">
                        <div className="card-body py-2 d-flex align-items-center gap-3">
                          <i className={`fas ${iconForFacility(facilityName)} text-muted`}></i>
                          <div className="flex-grow-1">
                            <div className="fw-bold text-capitalize small">{facilityName}</div>
                            <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                              {formatDateTime(b.timing)}
                            </div>
                          </div>
                          <span className="badge bg-secondary">Completed</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </>
            )}
          </div>

          {/* SIDEBAR */}
          <div className="col-lg-4">
            {/* Profile card */}
            <div className="card mb-4">
              <div className="card-body text-center">
                <div className="avatar-circle mx-auto mb-3">{initials}</div>
                <h5 className="text-nust-blue fw-bold mb-1">
                  {user?.firstName} {user?.lastName}
                </h5>
                <span className="badge bg-nust-gold text-capitalize mb-3">{user?.type}</span>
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

            {/* Quick links */}
            <div className="card mb-4">
              <div className="card-body">
                <h6 className="text-nust-blue fw-bold mb-3">Quick Links</h6>
                <div className="d-grid gap-2">
                  <Link to="/membership/view" className="btn btn-outline-nust btn-sm text-start">
                    <i className="fas fa-id-card me-2"></i>My Membership
                  </Link>
                  <button className="btn btn-outline-nust btn-sm text-start" disabled>
                    <i className="fas fa-history me-2"></i>Booking History
                  </button>
                  <button className="btn btn-outline-nust btn-sm text-start" disabled>
                    <i className="fas fa-credit-card me-2"></i>Payment Methods
                  </button>
                  <button className="btn btn-outline-nust btn-sm text-start" disabled>
                    <i className="fas fa-question-circle me-2"></i>Help &amp; Support
                  </button>
                </div>
              </div>
            </div>

            {/* Upcoming events teaser */}
            <div className="card">
              <div className="card-body">
                <h6 className="text-nust-blue fw-bold mb-3">
                  <i className="fas fa-bullhorn me-1"></i>Upcoming Events
                </h6>
                <p className="small text-muted mb-2">
                  Annual Swimming Competition — June 15
                </p>
                <p className="small text-muted mb-0">
                  Inter-department Cricket Tournament — July 10
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
