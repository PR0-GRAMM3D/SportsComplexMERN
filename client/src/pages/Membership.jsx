import { useState, useEffect } from 'react'
import API, { getErrorMessage } from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function Membership() {
  const { user } = useAuth()
  const [facilities, setFacilities] = useState([])
  const [rates, setRates] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [form, setForm] = useState({
    facilities: [],
    paymentMethod: 'online',
  })

  const [selectedFacilities, setSelectedFacilities] = useState([])
  const [priceBreakdown, setPriceBreakdown] = useState(null)

  // Load facilities and rates on mount
  useEffect(() => {
    const load = async () => {
      try {
        const [facRes, rateRes] = await Promise.all([
          API.get('/api/facilities?availabilityType=membership_only,both'),
          API.get('/api/memberships/rates'),
        ])
        setFacilities(facRes.data.facilities || [])
        setRates(rateRes.data)
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load membership data'))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // When facility selection changes, recalculate price
  const handleFacilityToggle = (facilityId) => {
    const updated = selectedFacilities.includes(facilityId)
      ? selectedFacilities.filter(id => id !== facilityId)
      : [...selectedFacilities, facilityId]
    
    setSelectedFacilities(updated)
    setForm({ ...form, facilities: updated })

    // Calculate price breakdown
    if (updated.length > 0 && rates) {
      const selected = facilities.filter(f => updated.includes(f._id))
      const hasSwim = selected.some(f => f.name === 'swimming')
      const hasGym = selected.some(f => f.name === 'gym')

      const breakdown = {}
      if (hasSwim && hasGym) {
        breakdown.masterCard = rates.masterCardRate || 0
      } else {
        if (hasSwim) breakdown.swimming = rates.swimmingRate || 0
        if (hasGym) breakdown.gym = rates.gymRate || 0
      }
      breakdown.registrationFee = rates.registrationFee || 0

      const total = Object.values(breakdown).reduce((a, b) => a + b, 0)
      setPriceBreakdown({ breakdown, total })
    } else {
      setPriceBreakdown(null)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (selectedFacilities.length === 0) {
      setError('Please select at least one facility')
      return
    }

    setSubmitting(true)
    try {
      await API.post('/api/memberships', {
        facilities: selectedFacilities,
        paymentMethod: form.paymentMethod,
      })
      alert('Membership created successfully!')
      setSelectedFacilities([])
      setForm({ facilities: [], paymentMethod: 'online' })
      setPriceBreakdown(null)
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create membership'))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-nust-blue"></div>
      </div>
    )
  }

  const membershipFacilities = facilities.filter(f => f.allowsMembership?.())

  return (
    <div className="fade-in">
      <section className="gradient-blue text-white py-4 mb-4">
        <div className="container">
          <h2 className="fw-bold mb-1"><i className="fas fa-id-card me-2"></i>Buy Membership</h2>
          <p className="mb-0 opacity-75">Get unlimited access to selected facilities</p>
        </div>
      </section>

      <div className="container py-4">
        <div className="row g-4">
          <div className="col-lg-8">
            <form onSubmit={handleSubmit} className="card p-4">
              {error && (
                <div className="alert alert-danger d-flex justify-content-between align-items-center mb-4">
                  <div><i className="fas fa-exclamation-circle me-2"></i>{error}</div>
                  <button type="button" className="btn-close" onClick={() => setError('')}></button>
                </div>
              )}

              {/* Facility Selection */}
              <div className="mb-4">
                <label className="form-label fw-bold text-nust-blue mb-3">
                  <i className="fas fa-dumbbell me-2"></i>Select Facilities
                </label>
                <div className="row g-3">
                  {membershipFacilities.map(f => (
                    <div key={f._id} className="col-md-6">
                      <div
                        className={`card cursor-pointer transition ${selectedFacilities.includes(f._id) ? 'border-nust-blue bg-light' : ''}`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleFacilityToggle(f._id)}
                      >
                        <div className="card-body d-flex align-items-center gap-3">
                          <input
                            type="checkbox"
                            className="form-check-input"
                            checked={selectedFacilities.includes(f._id)}
                            onChange={() => {}}
                            style={{ cursor: 'pointer' }}
                          />
                          <div className="flex-grow-1">
                            <h6 className="mb-1 text-capitalize text-nust-blue fw-bold">{f.name}</h6>
                            <small className="text-muted">{f.description || 'Premium facility'}</small>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Method */}
              <div className="mb-4">
                <label className="form-label fw-bold text-nust-blue">Payment Method</label>
                <div className="form-check">
                  <input
                    type="radio"
                    className="form-check-input"
                    id="mem-online"
                    value="online"
                    checked={form.paymentMethod === 'online'}
                    onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                  />
                  <label className="form-check-label" htmlFor="mem-online">
                    <i className="fas fa-credit-card me-2"></i>Online Payment
                  </label>
                </div>
                <div className="form-check">
                  <input
                    type="radio"
                    className="form-check-input"
                    id="mem-cash"
                    value="cash"
                    checked={form.paymentMethod === 'cash'}
                    onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                  />
                  <label className="form-check-label" htmlFor="mem-cash">
                    <i className="fas fa-coins me-2"></i>Cash at Counter
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-nust w-100"
                disabled={submitting || selectedFacilities.length === 0}
              >
                <i className="fas fa-check me-2"></i>
                {submitting ? 'Processing...' : 'Buy Membership'}
              </button>
            </form>
          </div>

          {/* Sidebar - Price Summary */}
          <div className="col-lg-4">
            <div className="card sticky-top" style={{ top: '20px' }}>
              <div className="card-header bg-nust-blue text-white">
                <h6 className="mb-0 fw-bold">Membership Summary</h6>
              </div>
              <div className="card-body">
                {selectedFacilities.length === 0 ? (
                  <p className="text-muted text-center py-3">Select facilities to see pricing</p>
                ) : (
                  <>
                    <div className="mb-3">
                      <small className="text-muted d-block">Selected Facilities:</small>
                      {facilities
                        .filter(f => selectedFacilities.includes(f._id))
                        .map(f => (
                          <span key={f._id} className="badge bg-nust-gold me-2 mb-2 text-capitalize">
                            {f.name}
                          </span>
                        ))}
                    </div>

                    <hr />

                    {priceBreakdown && (
                      <>
                        {Object.entries(priceBreakdown.breakdown).map(([key, value]) => (
                          <div key={key} className="d-flex justify-content-between small mb-2">
                            <span className="text-capitalize">{key === 'masterCard' ? 'Master Card Rate' : key === 'registrationFee' ? 'Registration Fee' : key}:</span>
                            <strong>Rs {value}</strong>
                          </div>
                        ))}

                        <hr />

                        <div className="d-flex justify-content-between fw-bold">
                          <span>Total:</span>
                          <span className="text-nust-gold" style={{ fontSize: '1.2em' }}>
                            Rs {priceBreakdown.total}
                          </span>
                        </div>

                        <small className="text-muted d-block mt-2">
                          <i className="fas fa-info-circle me-1"></i>
                          Membership is valid for one year from purchase date.
                        </small>
                      </>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Benefits Card */}
            <div className="card mt-4">
              <div className="card-body">
                <h6 className="text-nust-blue fw-bold mb-3">
                  <i className="fas fa-star me-2"></i>Membership Benefits
                </h6>
                <ul className="small mb-0">
                  <li className="mb-2"><i className="fas fa-check text-success me-2"></i>Unlimited access</li>
                  <li className="mb-2"><i className="fas fa-check text-success me-2"></i>Priority booking</li>
                  <li className="mb-2"><i className="fas fa-check text-success me-2"></i>Member discounts</li>
                  <li><i className="fas fa-check text-success me-2"></i>Valid for 1 year</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
