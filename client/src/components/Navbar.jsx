import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import NustLogo from './NustLogo'

/**
 * Public + authenticated navbar (mirrors layout.html in the Django project).
 *
 * Bootstrap 5 navbar with collapse for mobile. Right-side area swaps between
 * "Register / Login" buttons (anonymous) and a user dropdown (authenticated).
 */
export default function Navbar() {
  const { user, logout, isStaff } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const initials = user
    ? ((user.firstName?.[0] || '') + (user.lastName?.[0] || '')).toUpperCase()
        || user.username?.slice(0, 2).toUpperCase()
        || 'NU'
    : ''

  return (
    <nav className="navbar navbar-expand-lg bg-white sticky-top shadow-sm">
      <div className="container">
        {/* Brand: NUST + gold "Sports Complex" subtitle, matching layout.html */}
        <Link to="/" className="navbar-brand d-flex align-items-center">
          <NustLogo size={40} className="me-2" />
          <div className="d-flex flex-column lh-1">
            <span className="fw-bold text-nust-blue" style={{ fontSize: '1.1rem' }}>NUST</span>
            <span className="text-nust-gold" style={{ fontSize: '0.75rem' }}>Sports Complex</span>
          </div>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNavbar">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <NavLink to="/" end className="nav-link">Home</NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/facilities" className="nav-link">Facilities</NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/events" className="nav-link">Events</NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/contact" className="nav-link">Contact</NavLink>
            </li>
            {user && !isStaff && (
              <>
                <li className="nav-item">
                  <NavLink to="/dashboard" className="nav-link">Dashboard</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink to="/booking" className="nav-link">Book Facility</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink to="/membership" className="nav-link">Membership</NavLink>
                </li>
              </>
            )}
          </ul>

          {/* Right side: anon buttons vs authenticated dropdown */}
          <div className="d-flex align-items-center gap-2">
            {!user ? (
              <>
                <Link to="/register" className="btn btn-outline-nust btn-sm">
                  <i className="fas fa-user-plus me-1"></i>Register
                </Link>
                <Link to="/login" className="btn btn-nust btn-sm">
                  <i className="fas fa-sign-in-alt me-1"></i>Login
                </Link>
              </>
            ) : (
              <div className="dropdown">
                <button
                  className="btn btn-light dropdown-toggle d-flex align-items-center"
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <div
                    className="avatar-circle me-2"
                    style={{ width: 32, height: 32, fontSize: '0.85rem' }}
                  >
                    {initials}
                  </div>
                  <span className="d-none d-md-inline">{user.firstName || user.username}</span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end">
                  <li>
                    <Link className="dropdown-item" to="/dashboard">
                      <i className="fas fa-tachometer-alt me-2 text-nust-blue"></i>Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item" to="/membership/view">
                      <i className="fas fa-id-card me-2 text-nust-blue"></i>My Membership
                    </Link>
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button className="dropdown-item text-danger" onClick={handleLogout}>
                      <i className="fas fa-sign-out-alt me-2"></i>Logout
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
