import { useState, useEffect } from 'react'
import API, { getErrorMessage } from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function Booking() {
  const { user } = useAuth()
  const [facilities, setFacilities] = useState([])
  const [selectedFacility, setSelectedFacility] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [form, setForm] = useState({
    facilityId: '',
    timing: '',
    paymentMethod: 'online',
    numberOfPlayers: null,
    isMixedGender: false,
  })

  const [rate, setRate] = useState(null)
  const [availability, setAvailability] = useState(null)

  // Load all facilities on mount
  useEffect(() => {
    const loadFacilities = async () => {
      try {
        const { data } = await API.get('/api/facilities')
        setFacilities(data.facilities || [])
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load facilities'))
      } finally {
        setLoading(false)
      }
    }
    loadFacilities()
  }, [])

  // When facility changes, fetch its rate
  const handleFacilityChange = async (facilityId) => {
    setForm({ ...form, facilityId })
    const facility = facilities.find(f => f._id === facilityId)
    setSelectedFacility(facility)
    setRate(null)
    setAvailability(null)

    try {
      const { data } = await API.get(`/api/facilities/${facilityId}/rate`)
      setRate(data)
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load facility rate'))
    }
  }

  // Check availability when timing changes
  const handleTimingChange = async (timing) => {
    setForm({ ...form, timing })
    if (!form.facilityId || !timing) return

    try {
      const { data } = await API.get(`/api/facilities/${form.facilityId}/availability`, {
        params: { timing },
      })
      setAvailability(data)
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to check availability'))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    if (!form.facilityId || !form.timing || !form.paymentMethod) {
      setError('Please fill in all required fields')
      return
    }

    if (selectedFacility?.name === 'bowling' && !form.numberOfPlayers) {
      setError('Number of players is required for bowling')
      return
    }

    setSubmitting(true)
    try {
      await API.post('/api/bookings', {
        facilityId: form.facilityId,
        timing: form.timing,
        paymentMethod: form.paymentMethod,
        numberOfPlayers: form.numberOfPlayers,
        isMixedGender: form.isMixedGender,
      })
      alert('Booking created successfully!')
      setForm({ facilityId: '', timing: '', paymentMethod: 'online', numberOfPlayers: null, isMixedGender: false })
      setSelectedFacility(null)
      setRate(null)
      setAvailability(null)
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create booking'))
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

  return (
    <div className="fade-in">
      <section className="gradient-blue text-white py-4 mb-4">
        <div className="container">
          <h2 className="fw-bold mb-1"><i className="fas fa-calendar-plus me-2"></i>Book a Facility</h2>
          <p className="mb-0 opacity-75">Reserve your spot at NUST Sports Complex</p>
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
                <label className="form-label fw-bold text-nust-blue">Select Facility</label>
                <div className="row g-2">
                  {facilities.filter(f => f.isBookable?.()).map(f => (
                    <div key={f._id} className="col-md-6">
                      <input
                        type="radio"
                        name="facility"
                        id={`facility-${f._id}`}
                        value={f._id}
                        checked={form.facilityId === f._id}
                        onChange={(e) => handleFacilityChange(e.target.value)}
                        className="form-check-input"
                      />
                      <label htmlFor={`facility-${f._id}`} className="form-check-label ms-2 w-100 cursor-pointer">
                        <i className="fas fa-check-circle text-success me-2"></i>
                        <strong>{f.name}</strong>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Date & Time */}
              <div className="mb-4">
                <label className="form-label fw-bold text-nust-blue">Date & Time</label>
                <input
                  type="datetime-local"
                  className="form-control"
                  value={form.timing}
                  onChange={(e) => handleTimingChange(e.target.value)}
                  required
                />
                {availability && !availability.available && (
                  <div className="alert alert-warning mt-2 small">
                    <i className="fas fa-info-circle me-1"></i>{availability.message}
                  </div>
                )}
                {availability && availability.available && (
                  <div className="alert alert-success mt-2 small">
                    <i className="fas fa-check-circle me-1"></i>Available - {availability.availableUnits} unit(s) left
                  </div>
                )}
              </div>

              {/* Bowling-specific fields */}
              {selectedFacility?.name === 'bowling' && (
                <>
                  <div className="mb-4">
                    <label className="form-label fw-bold text-nust-blue">Number of Players</label>
                    <input
                      type="number"
                      className="form-control"
                      min="1"
                      value={form.numberOfPlayers || ''}
                      onChange={(e) => setForm({ ...form, numberOfPlayers: parseInt(e.target.value) || null })}
                      required
                    />
                  </div>

                  <div className="mb-4">
                    <div className="form-check">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        id="mixedGender"
                        checked={form.isMixedGender}
                        onChange={(e) => setForm({ ...form, isMixedGender: e.target.checked })}
                      />
                      <label className="form-check-label" htmlFor="mixedGender">
                        Mixed gender group (requires 2 alleys)
                      </label>
                    </div>
                  </div>
                </>
              )}

              {/* Payment Method */}
              <div className="mb-4">
                <label className="form-label fw-bold text-nust-blue">Payment Method</label>
                <div className="form-check">
                  <input
                    type="radio"
                    className="form-check-input"
                    id="online"
                    value="online"
                    checked={form.paymentMethod === 'online'}
                    onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                  />
                  <label className="form-check-label" htmlFor="online">
                    <i className="fas fa-credit-card me-2"></i>Online Payment
                  </label>
                </div>
                <div className="form-check">
                  <input
                    type="radio"
                    className="form-check-input"
                    id="cash"
                    value="cash"
                    checked={form.paymentMethod === 'cash'}
                    onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                  />
                  <label className="form-check-label" htmlFor="cash">
                    <i className="fas fa-coins me-2"></i>Cash at Counter
                  </label>
                </div>
              </div>

              <button type="submit" className="btn btn-nust w-100" disabled={submitting || !availability?.available}>
                <i className="fas fa-check me-2"></i>
                {submitting ? 'Booking...' : 'Confirm Booking'}
              </button>
            </form>
          </div>

          {/* Sidebar - Price Summary */}
          <div className="col-lg-4">
            {rate && (
              <div className="card mb-4 sticky-top" style={{ top: '20px' }}>
                <div className="card-header bg-nust-blue text-white">
                  <h6 className="mb-0 fw-bold">Booking Summary</h6>
                </div>
                <div className="card-body">
                  <div className="mb-3">
                    <div className="d-flex justify-content-between small mb-1">
                      <span>Facility:</span>
                      <strong>{selectedFacility?.name || '—'}</strong>
                    </div>
                    <div className="d-flex justify-content-between small mb-1">
                      <span>Date & Time:</span>
                      <strong>{form.timing ? new Date(form.timing).toLocaleString() : '—'}</strong>
                    </div>
                  </div>

                  <hr />

                  <div className="d-flex justify-content-between mb-2">
                    <span>Base Rate:</span>
                    <strong>Rs {rate.bookingRate || 0}</strong>
                  </div>

                  {selectedFacility?.name === 'bowling' && form.numberOfPlayers && (
                    <div className="d-flex justify-content-between mb-2 small text-muted">
                      <span>Alleys:</span>
                      <strong>{form.isMixedGender || form.numberOfPlayers > 4 ? 2 : 1}</strong>
                    </div>
                  )}

                  <hr />

                  <div className="d-flex justify-content-between fw-bold">
                    <span>Total:</span>
                    <span className="text-nust-gold" style={{ fontSize: '1.2em' }}>
                      Rs {rate.bookingRate || 0}
                    </span>
                  </div>

                  <small className="text-muted d-block mt-2">
                    Payment will be processed {form.paymentMethod === 'online' ? 'online' : 'at the counter'}
                  </small>
                </div>
              </div>
            )}

            {/* Info Card */}
            <div className="card">
              <div className="card-body">
                <h6 className="text-nust-blue fw-bold mb-3">
                  <i className="fas fa-info-circle me-2"></i>Booking Info
                </h6>
                <p className="small mb-2">
                  <strong>Cancellation:</strong> Cancel up to 2 hours before your booking time.
                </p>
                <p className="small mb-0">
                  <strong>Walk-in:</strong> You can also visit the counter for same-day bookings.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
