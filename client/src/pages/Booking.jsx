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
    numberOfPlayers: null,
    isMixedGender: false,
  })

  const [rate, setRate] = useState(null)
  const [availability, setAvailability] = useState(null)

  // Load all facilities on mount
  useEffect(() => {
    const loadFacilities = async () => {
      try {
        const { data } = await API.get('/facilities')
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
      const { data } = await API.get(`/facilities/${facilityId}/rate`)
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
      const { data } = await API.get(`/facilities/${form.facilityId}/availability`, {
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
    
    if (!form.facilityId || !form.timing) {
      setError('Please select a facility and time')
      return
    }

    if (selectedFacility?.name === 'bowling') {
      if (!form.numberOfPlayers || form.numberOfPlayers < 1 || form.numberOfPlayers > 8) {
        setError('Number of players must be between 1 and 8')
        return
      }
    }

    setSubmitting(true)
    try {
      await API.post('/bookings', {
        facilityId: form.facilityId,
        timing: form.timing,
        paymentMethod: 'cash',
        numberOfPlayers: form.numberOfPlayers,
        isMixedGender: form.isMixedGender,
      })
      alert('Booking confirmed! Please pay at the counter.')
      setForm({ facilityId: '', timing: '', numberOfPlayers: null, isMixedGender: false })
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
                <label className="form-label fw-bold text-nust-blue mb-3">
                  <i className="fas fa-dumbbell me-2"></i>Select Facility
                </label>
                <div className="row g-3">
                  {facilities
                    .filter(f => f.availabilityType === 'booking_only' || f.availabilityType === 'both')
                    .map(f => {
                      const selected = form.facilityId === f._id
                      const icon = {
                        bowling: 'fa-bowling-ball',
                        snooker: 'fa-circle',
                        badminton: 'fa-feather',
                        'table tennis': 'fa-table-tennis-paddle-ball',
                      }[f.name] || 'fa-trophy'
                      return (
                        <div key={f._id} className="col-md-6">
                          <div
                            className={`card transition ${selected ? 'border-nust-blue bg-light' : ''}`}
                            style={{ cursor: 'pointer' }}
                            onClick={() => handleFacilityChange(f._id)}
                          >
                            <div className="card-body d-flex align-items-center gap-3">
                              <input
                                type="radio"
                                name="facility"
                                className="form-check-input mt-0"
                                checked={selected}
                                onChange={() => {}}
                                style={{ cursor: 'pointer' }}
                              />
                              <i className={`fas ${icon} fa-2x text-nust-gold`}></i>
                              <div className="flex-grow-1">
                                <h6 className="mb-1 text-capitalize text-nust-blue fw-bold">{f.name}</h6>
                                <small className="text-muted">
                                  {f.name === 'bowling' ? 'Rs 200 / person' : 'Free booking'}
                                </small>
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                </div>
              </div>

              {/* Date & Time */}
              <div className="mb-4">
                <label className="form-label fw-bold text-nust-blue">Date & Time</label>
                <input
                  type="datetime-local"
                  className="form-control"
                  value={form.timing}
                  min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)}
                  onChange={(e) => handleTimingChange(e.target.value)}
                  required
                />
                <small className="text-muted">
                  Complex hours: 09:00 – 23:00. Each booking lasts 1 hour.
                </small>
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
                      max="8"
                      value={form.numberOfPlayers || ''}
                      onChange={(e) => setForm({ ...form, numberOfPlayers: parseInt(e.target.value) || null })}
                      required
                    />
                    <small className="text-muted">Min 1, max 8 players per booking.</small>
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

              <div className="alert alert-info small mb-4">
                <i className="fas fa-coins me-2"></i>
                Payment will be collected in <strong>cash at the counter</strong> on arrival.
              </div>

              <button
                type="submit"
                className="btn btn-nust w-100"
                disabled={submitting}
              >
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
                      <strong className="text-capitalize">{selectedFacility?.name || '—'}</strong>
                    </div>
                    <div className="d-flex justify-content-between small mb-1">
                      <span>Date & Time:</span>
                      <strong>{form.timing ? new Date(form.timing).toLocaleString() : '—'}</strong>
                    </div>
                  </div>

                  <hr />

                  {selectedFacility?.name === 'bowling' ? (
                    <>
                      <div className="d-flex justify-content-between mb-2">
                        <span>Rate:</span>
                        <strong>Rs 200 / person</strong>
                      </div>
                      <div className="d-flex justify-content-between mb-2 small">
                        <span>Players:</span>
                        <strong>{form.numberOfPlayers || 0}</strong>
                      </div>
                      <div className="d-flex justify-content-between mb-2 small text-muted">
                        <span>Alleys booked:</span>
                        <strong>{form.isMixedGender || (form.numberOfPlayers || 0) > 4 ? 2 : 1}</strong>
                      </div>
                      <hr />
                      <div className="d-flex justify-content-between fw-bold">
                        <span>Total:</span>
                        <span className="text-nust-gold" style={{ fontSize: '1.2em' }}>
                          Rs {200 * (form.numberOfPlayers || 0)}
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="d-flex justify-content-between mb-2">
                        <span>Base Rate:</span>
                        <strong>Rs {rate.bookingRate || 0}</strong>
                      </div>
                      <hr />
                      <div className="d-flex justify-content-between fw-bold">
                        <span>Total:</span>
                        <span className="text-nust-gold" style={{ fontSize: '1.2em' }}>
                          Rs {rate.bookingRate || 0}
                        </span>
                      </div>
                    </>
                  )}

                  <small className="text-muted d-block mt-2">
                    Payment in cash at the counter.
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
