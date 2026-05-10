import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API, { getErrorMessage } from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function ViewMembership() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [membership, setMembership] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await API.get('/memberships/active')
        setMembership(data.membership)
      } catch (err) {
        setError(getErrorMessage(err, 'No active membership found'))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const formatDate = (iso) => {
    if (!iso) return '—'
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const getDaysLeft = (endDate) => {
    if (!endDate) return 0
    const days = Math.ceil((new Date(endDate) - new Date()) / (1000 * 60 * 60 * 24))
    return Math.max(0, days)
  }

  const handleCancel = async () => {
    if (!membership?._id) return
    if (!window.confirm('Are you sure you want to cancel your membership? This cannot be undone.')) return
    setActionLoading(true)
    try {
      await API.put(`/memberships/${membership._id}/cancel`)
      alert('Membership cancelled.')
      setMembership(null)
      setError('No active membership found')
    } catch (err) {
      alert(getErrorMessage(err, 'Failed to cancel membership'))
    } finally {
      setActionLoading(false)
    }
  }

  const handleRenew = () => {
    if (!window.confirm('Renewing will cancel your current membership and take you to the purchase page. Continue?')) return
    handleCancelAndRedirect()
  }

  const handleModify = () => {
    if (!window.confirm('Modifying facilities will cancel your current membership and take you to the purchase page where you can pick new facilities. Continue?')) return
    handleCancelAndRedirect()
  }

  const handleCancelAndRedirect = async () => {
    if (!membership?._id) {
      navigate('/membership')
      return
    }
    setActionLoading(true)
    try {
      await API.put(`/memberships/${membership._id}/cancel`)
      navigate('/membership')
    } catch (err) {
      alert(getErrorMessage(err, 'Failed to cancel current membership'))
      setActionLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-nust-blue"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="fade-in">
        <section className="gradient-blue text-white py-4 mb-4">
          <div className="container">
            <h2 className="fw-bold mb-1"><i className="fas fa-id-card me-2"></i>My Membership</h2>
          </div>
        </section>

        <div className="container py-4">
          <div className="card text-center p-5">
            <i className="fas fa-inbox fa-3x text-muted mb-3"></i>
            <h5 className="text-muted">No Active Membership</h5>
            <p className="text-muted mb-4">You don't have an active membership yet.</p>
            <Link to="/membership" className="btn btn-nust">
              <i className="fas fa-plus me-2"></i>Buy Membership
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const daysLeft = membership?.endDate ? getDaysLeft(membership.endDate) : 0
  const isExpiringSoon = daysLeft <= 30 && daysLeft > 0

  return (
    <div className="fade-in">
      <section className="gradient-blue text-white py-4 mb-4">
        <div className="container">
          <h2 className="fw-bold mb-1"><i className="fas fa-id-card me-2"></i>My Membership</h2>
          <p className="mb-0 opacity-75">Active membership details</p>
        </div>
      </section>

      <div className="container py-4">
        <div className="row g-4">
          <div className="col-lg-8">
            {/* Membership Status */}
            <div className="card mb-4">
              <div className={`card-header ${isExpiringSoon ? 'bg-warning' : 'bg-success'} text-white`}>
                <h5 className="mb-0 fw-bold">
                  {isExpiringSoon ? 'Expiring Soon' : 'Active'}
                </h5>
              </div>
              <div className="card-body">
                <div className="row g-4">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <small className="text-muted d-block">Start Date</small>
                      <strong className="text-nust-blue">{formatDate(membership?.startDate)}</strong>
                    </div>
                    <div>
                      <small className="text-muted d-block">End Date</small>
                      <strong className="text-nust-blue">{formatDate(membership?.endDate)}</strong>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <small className="text-muted d-block">Status</small>
                      <span className={`badge ${membership?.status === 'active' ? 'bg-success' : 'bg-secondary'}`}>
                        {membership?.status}
                      </span>
                    </div>
                    <div>
                      <small className="text-muted d-block">Days Remaining</small>
                      <strong className={daysLeft <= 30 ? 'text-warning' : 'text-success'}>
                        {daysLeft} days
                      </strong>
                    </div>
                  </div>
                </div>

                {isExpiringSoon && (
                  <div className="alert alert-warning mt-3 mb-0">
                    <i className="fas fa-exclamation-triangle me-2"></i>
                    Your membership expires in {daysLeft} days. Renew now to avoid service interruption.
                  </div>
                )}
              </div>
            </div>

            {/* Facilities Included */}
            <div className="card">
              <div className="card-header bg-nust-blue text-white">
                <h6 className="mb-0 fw-bold">Included Facilities</h6>
              </div>
              <div className="card-body">
                {membership?.facilities && membership.facilities.length > 0 ? (
                  <div className="row g-3">
                    {membership.facilities.map(f => (
                      <div key={f._id} className="col-md-6">
                        <div className="d-flex align-items-center gap-3 p-3 bg-light rounded">
                          <div className="flex-shrink-0">
                            <i className="fas fa-check-circle text-success fa-lg"></i>
                          </div>
                          <div className="flex-grow-1">
                            <h6 className="mb-0 text-capitalize text-nust-blue">{f.name}</h6>
                            <small className="text-muted">{f.description || 'Premium facility'}</small>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted mb-0">No facilities associated with this membership</p>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="col-lg-4">
            {/* Quick Actions */}
            <div className="card mb-4">
              <div className="card-body">
                <h6 className="text-nust-blue fw-bold mb-3">Quick Actions</h6>
                <div className="d-grid gap-2">
                  <button
                    className="btn btn-nust btn-sm"
                    onClick={handleRenew}
                    disabled={actionLoading}
                  >
                    <i className="fas fa-redo me-2"></i>Renew Membership
                  </button>
                  <button
                    className="btn btn-outline-nust btn-sm"
                    onClick={handleModify}
                    disabled={actionLoading}
                  >
                    <i className="fas fa-edit me-2"></i>Modify Facilities
                  </button>
                  <button
                    className="btn btn-outline-danger btn-sm"
                    onClick={handleCancel}
                    disabled={actionLoading}
                  >
                    <i className="fas fa-times me-2"></i>
                    {actionLoading ? 'Working...' : 'Cancel Membership'}
                  </button>
                </div>
              </div>
            </div>

            {/* Payment Info */}
            <div className="card">
              <div className="card-header bg-nust-blue text-white">
                <h6 className="mb-0 fw-bold">Payment Details</h6>
              </div>
              <div className="card-body">
                <div className="mb-3 pb-3 border-bottom">
                  <small className="text-muted d-block">Amount Paid</small>
                  <strong className="text-nust-gold" style={{ fontSize: '1.3em' }}>
                    Rs {membership?.payment?.amount || 0}
                  </strong>
                </div>
                <div className="mb-3 pb-3 border-bottom">
                  <small className="text-muted d-block">Payment Method</small>
                  <strong className="text-capitalize">
                    {membership?.payment?.paymentMethod === 'online' ? 'Online' : 'Cash'}
                  </strong>
                </div>
                <div>
                  <small className="text-muted d-block">Transaction Date</small>
                  <strong>{formatDate(membership?.createdAt)}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}