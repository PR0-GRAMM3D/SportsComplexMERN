import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../api/axios'

// Note: 'staff' is intentionally omitted — staff are created by an admin,
// not via public registration.
const USER_TYPES = [
  { value: 'student', label: 'Student' },
  { value: 'faculty', label: 'Faculty' },
  { value: 'alumni', label: 'Alumni' },
  { value: 'resident', label: 'Resident' },
  { value: 'nstp resident pakistani', label: 'NSTP Resident (Pakistani)' },
  { value: 'nstp resident foreign', label: 'NSTP Resident (Foreign)' },
]

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    phoneNumber: '',
    firstName: '',
    lastName: '',
    type: 'student',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Client-side checks first — saves a round-trip and gives instant feedback.
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (form.phoneNumber.length !== 11) {
      setError('Phone number must be exactly 11 digits.')
      return
    }

    setSubmitting(true)
    try {
      // confirmPassword stays client-side; server only needs `password`.
      const { confirmPassword, ...payload } = form
      await register(payload)
      navigate('/dashboard')
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-split row g-0 fade-in">
      {/* LEFT: brand panel with facility icons */}
      <div className="col-lg-5 auth-side d-none d-lg-flex align-items-center justify-content-center p-5">
        <div className="text-center" style={{ maxWidth: 400 }}>
          <h2 className="fw-bold mb-2">Join Our Community</h2>
          <p className="text-nust-gold mb-5">Get access to all NUST sports facilities</p>

          <div className="row g-4">
            <div className="col-6">
              <div className="p-4 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                <i className="fas fa-swimming-pool fa-3x text-nust-gold mb-2"></i>
                <div className="small">Swimming</div>
              </div>
            </div>
            <div className="col-6">
              <div className="p-4 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                <i className="fas fa-dumbbell fa-3x text-nust-gold mb-2"></i>
                <div className="small">Gym</div>
              </div>
            </div>
            <div className="col-6">
              <div className="p-4 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                <i className="fas fa-table-tennis-paddle-ball fa-3x text-nust-gold mb-2"></i>
                <div className="small">Table Tennis</div>
              </div>
            </div>
            <div className="col-6">
              <div className="p-4 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                <i className="fas fa-bowling-ball fa-3x text-nust-gold mb-2"></i>
                <div className="small">Bowling</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT: form */}
      <div className="col-lg-7 d-flex align-items-center justify-content-center p-4 p-md-5">
        <div className="w-100" style={{ maxWidth: 600 }}>
          <h3 className="text-nust-blue fw-bold mb-1">Create Account</h3>
          <p className="text-muted mb-4">Fill in your details to get started</p>

          {error && (
            <div className="alert alert-danger d-flex align-items-start" role="alert">
              <i className="fas fa-exclamation-circle me-2 mt-1"></i>
              <div className="flex-grow-1">{error}</div>
              <button
                type="button"
                className="btn-close ms-2"
                onClick={() => setError('')}
              ></button>
            </div>
          )}

          <form onSubmit={onSubmit} noValidate>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">First Name</label>
                <input
                  name="firstName" type="text" className="form-control" required
                  value={form.firstName} onChange={onChange}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Last Name</label>
                <input
                  name="lastName" type="text" className="form-control" required
                  value={form.lastName} onChange={onChange}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Username</label>
                <input
                  name="username" type="text" className="form-control" required
                  value={form.username} onChange={onChange}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Email</label>
                <input
                  name="email" type="email" className="form-control" required
                  value={form.email} onChange={onChange}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Phone (11 digits)</label>
                <input
                  name="phoneNumber" type="tel" className="form-control" required
                  maxLength={11} pattern="[0-9]{11}"
                  placeholder="03001234567"
                  value={form.phoneNumber} onChange={onChange}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">User Type</label>
                <select
                  name="type" className="form-select" required
                  value={form.type} onChange={onChange}
                >
                  {USER_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label">Password</label>
                <input
                  name="password" type="password" className="form-control" required
                  minLength={6}
                  value={form.password} onChange={onChange}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Confirm Password</label>
                <input
                  name="confirmPassword" type="password" className="form-control" required
                  minLength={6}
                  value={form.confirmPassword} onChange={onChange}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-nust w-100 mt-4 mb-3" disabled={submitting}>
              {submitting ? (
                <><span className="spinner-border spinner-border-sm me-2"></span>Creating account...</>
              ) : (
                <><i className="fas fa-user-plus me-2"></i>Create Account</>
              )}
            </button>
          </form>

          <hr />
          <p className="text-center small mb-0">
            Already have an account?{' '}
            <Link to="/login" className="text-nust-blue fw-semibold text-decoration-none">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
