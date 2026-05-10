import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import NustLogo from './NustLogo'

/**
 * Slim navbar for the /staff/* section. Same shape as Navbar but branded
 * "Staff Portal" and only exposes staff-relevant routes.
 */
export default function StaffNavbar() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/staff/login')
  }

  const initials = user
    ? ((user.firstName?.[0] || '') + (user.lastName?.[0] || '')).toUpperCase()
        || user.username?.slice(0, 2).toUpperCase()
        || 'NU'
    : ''

  return (
    <nav className="navbar navbar-expand-lg bg-white sticky-top shadow-sm">
      <div className="container">
        <Link to="/staff/dashboard" className="navbar-brand d-flex align-items-center">
          <NustLogo size={40} className="me-2" />
          <div className="d-flex flex-column lh-1">
            <span className="fw-bold text-nust-blue" style={{ fontSize: '1.1rem' }}>NUST</span>
            <span className="text-nust-gold" style={{ fontSize: '0.75rem' }}>Staff Portal</span>
          </div>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#staffNavbar"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="staffNavbar">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            {user && (
              <>
                <li className="nav-item">
                  <NavLink to="/staff/dashboard" className="nav-link">Dashboard</NavLink>
                </li>
                {isAdmin && (
                  <li className="nav-item">
                    <NavLink to="/staff/admin" className="nav-link">
                      <i className="fas fa-shield-alt me-1"></i>Admin
                    </NavLink>
                  </li>
                )}
              </>
            )}
          </ul>

          <div className="d-flex align-items-center gap-2">
            {!user ? (
              <Link to="/staff/login" className="btn btn-nust btn-sm">
                <i className="fas fa-sign-in-alt me-1"></i>Staff Login
              </Link>
            ) : (
              <div className="dropdown">
                <button
                  className="btn btn-light dropdown-toggle d-flex align-items-center"
                  type="button"
                  data-bs-toggle="dropdown"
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
