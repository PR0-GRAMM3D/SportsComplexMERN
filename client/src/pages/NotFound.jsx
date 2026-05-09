import { Link } from 'react-router-dom'

/**
 * 404 page. Catches any unmatched route via "*" in App.jsx.
 * Keeps a friendly tone and offers a clear way back to the home page.
 */
export default function NotFound() {
  return (
    <div className="container py-5 fade-in">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6 text-center">
          <div className="card p-5">
            <i
              className="fas fa-compass fa-5x text-nust-gold mb-4"
              aria-hidden="true"
            ></i>
            <h1 className="display-4 fw-bold text-nust-blue mb-2">404</h1>
            <h3 className="fw-bold mb-3">Page Not Found</h3>
            <p className="text-muted mb-4">
              We couldn&apos;t find the page you&apos;re looking for. It may have been
              moved, renamed, or never existed.
            </p>
            <div className="d-flex gap-2 justify-content-center flex-wrap">
              <Link to="/" className="btn btn-nust">
                <i className="fas fa-home me-2"></i>Go Home
              </Link>
              <Link to="/dashboard" className="btn btn-outline-nust">
                <i className="fas fa-tachometer-alt me-2"></i>My Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
