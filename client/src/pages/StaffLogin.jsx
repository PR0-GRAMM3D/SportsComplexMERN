import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../api/axios'

export default function StaffLogin() {
  const { staffLogin } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await staffLogin(form.username, form.password)
      navigate('/staff/dashboard')
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid credentials or not registered as staff.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-split row g-0 fade-in" style={{ minHeight: '100vh' }}>
      {/* LEFT: brand panel */}
      <div className="col-lg-6 auth-side d-none d-lg-flex align-items-center justify-content-center p-5 gradient-blue">
        <div className="text-center text-white" style={{ maxWidth: 400 }}>
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-circle bg-white text-nust-blue fw-bold mb-4"
            style={{ width: 80, height: 80, fontSize: '2rem' }}
          >
            <i className="fas fa-users"></i>
          </div>
          <h2 className="fw-bold mb-2">NUST Sports Complex</h2>
          <p className="text-nust-gold mb-5">Staff Management Portal</p>
          <blockquote className="fst-italic">
            "Effective facility management ensures exceptional member experiences."
          </blockquote>
        </div>
      </div>

      {/* RIGHT: form */}
      <div className="col-lg-6 d-flex align-items-center justify-content-center p-4 p-lg-5">
        <div style={{ width: '100%', maxWidth: 400 }}>
          <h3 className="fw-bold text-nust-blue mb-1">Staff Login</h3>
          <p className="text-muted mb-4">Access the staff management dashboard</p>

          <form onSubmit={onSubmit}>
            {error && (
              <div className="alert alert-danger d-flex justify-content-between align-items-center mb-4">
                <div><i className="fas fa-exclamation-circle me-2"></i>{error}</div>
                <button type="button" className="btn-close" onClick={() => setError('')}></button>
              </div>
            )}

            <div className="mb-3">
              <label className="form-label fw-bold text-nust-blue">Username</label>
              <input
                type="text"
                name="username"
                className="form-control"
                placeholder="Enter your username"
                value={form.username}
                onChange={onChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-bold text-nust-blue">Password</label>
              <input
                type="password"
                name="password"
                className="form-control"
                placeholder="Enter your password"
                value={form.password}
                onChange={onChange}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-nust w-100 fw-bold"
              disabled={submitting}
            >
              {submitting ? 'Logging in...' : 'Login to Dashboard'}
            </button>
          </form>

          <hr className="my-4" />

          <div className="text-center">
            <p className="text-muted small">
              Not a staff member?{' '}
              <Link to="/login" className="text-nust-blue fw-bold text-decoration-none">
                User Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}