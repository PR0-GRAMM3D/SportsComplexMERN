import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../api/axios'

/**
 * User login — split layout matching login.html.
 * Left: NUST blue panel with logo + Aristotle quote.
 * Right: form with username + password.
 */
export default function Login() {
  const { login } = useAuth()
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
      await login(form.username, form.password)
      navigate('/dashboard')
    } catch (err) {
      // Surface server message (e.g. "Invalid credentials") rather than a
      // generic toast — easier for users to fix.
      setError(getErrorMessage(err, 'Invalid username or password.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-split row g-0 fade-in">
      {/* LEFT: brand panel */}
      <div className="col-lg-6 auth-side d-none d-lg-flex align-items-center justify-content-center p-5">
        <div className="text-center" style={{ maxWidth: 400 }}>
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-circle bg-white text-nust-blue fw-bold mb-4"
            style={{ width: 80, height: 80, fontSize: '2rem' }}
          >
            N
          </div>
          <h2 className="fw-bold mb-2">NUST Sports Complex</h2>
          <p className="text-nust-gold mb-5">Welcome back</p>
          <blockquote className="fst-italic">
            <i className="fas fa-quote-left me-2 text-nust-gold"></i>
            A healthy body bears a healthy mind.
            <i className="fas fa-quote-right ms-2 text-nust-gold"></i>
            <footer className="mt-3 small">— Aristotle</footer>
          </blockquote>
        </div>
      </div>

      {/* RIGHT: form */}
      <div className="col-lg-6 d-flex align-items-center justify-content-center p-4 p-md-5">
        <div className="w-100" style={{ maxWidth: 420 }}>
          <h3 className="text-nust-blue fw-bold mb-1">Sign In</h3>
          <p className="text-muted mb-4">Enter your credentials to continue</p>

          {error && (
            <div className="alert alert-danger d-flex align-items-start" role="alert">
              <i className="fas fa-exclamation-circle me-2 mt-1"></i>
              <div className="flex-grow-1">{error}</div>
              <button
                type="button"
                className="btn-close ms-2"
                onClick={() => setError('')}
                aria-label="Close"
              ></button>
            </div>
          )}

          <form onSubmit={onSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="username" className="form-label">Username</label>
              <div className="input-group">
                <span className="input-group-text"><i className="fas fa-user"></i></span>
                <input
                  id="username"
                  name="username"
                  type="text"
                  className="form-control"
                  required
                  autoComplete="username"
                  value={form.username}
                  onChange={onChange}
                />
              </div>
            </div>

            <div className="mb-4">
              <label htmlFor="password" className="form-label">Password</label>
              <div className="input-group">
                <span className="input-group-text"><i className="fas fa-lock"></i></span>
                <input
                  id="password"
                  name="password"
                  type="password"
                  className="form-control"
                  required
                  autoComplete="current-password"
                  value={form.password}
                  onChange={onChange}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-nust w-100 mb-3" disabled={submitting}>
              {submitting ? (
                <><span className="spinner-border spinner-border-sm me-2"></span>Signing in...</>
              ) : (
                <><i className="fas fa-sign-in-alt me-2"></i>Sign In</>
              )}
            </button>
          </form>

          <hr />
          <div className="text-center">
            <p className="mb-2 small">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="text-nust-blue fw-semibold text-decoration-none">
                Register here
              </Link>
            </p>
            <p className="mb-0 small">
              <Link to="/staff/login" className="text-muted text-decoration-none">
                <i className="fas fa-user-tie me-1"></i>Staff Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
