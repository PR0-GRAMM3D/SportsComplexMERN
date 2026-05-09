/**
 * Site footer with three columns: about + socials, quick links, contact info.
 * Mirrors layout.html footer in the Django project.
 *
 * Quick links are placeholders (#) since those marketing pages don't exist
 * in the React port yet.
 */
export default function Footer() {
  return (
    <footer className="site-footer mt-auto pt-5 pb-3">
      <div className="container">
        <div className="row g-4">
          {/* Column 1 — Brand + about + socials */}
          <div className="col-md-4">
            <div className="d-flex align-items-center mb-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-circle bg-nust-gold text-white fw-bold me-2"
                style={{ width: 40, height: 40 }}
              >
                N
              </div>
              <div className="lh-1">
                <div className="fw-bold text-white" style={{ fontSize: '1.1rem' }}>NUST</div>
                <div className="text-nust-gold" style={{ fontSize: '0.75rem' }}>Sports Complex</div>
              </div>
            </div>
            <p className="small">
              State-of-the-art sports facilities for the NUST community. Promoting health,
              fitness, and a vibrant campus life.
            </p>
            <div className="d-flex gap-3 mt-3">
              <a href="#" aria-label="Facebook"><i className="fab fa-facebook fa-lg"></i></a>
              <a href="#" aria-label="Twitter"><i className="fab fa-twitter fa-lg"></i></a>
              <a href="#" aria-label="Instagram"><i className="fab fa-instagram fa-lg"></i></a>
              <a href="#" aria-label="YouTube"><i className="fab fa-youtube fa-lg"></i></a>
            </div>
          </div>

          {/* Column 2 — Quick links */}
          <div className="col-md-4">
            <h6 className="text-white mb-3">Quick Links</h6>
            <ul className="list-unstyled small">
              <li className="mb-2"><a href="/facilities"><i className="fas fa-chevron-right me-2 text-nust-gold"></i>Facilities</a></li>
              <li className="mb-2"><a href="/membership"><i className="fas fa-chevron-right me-2 text-nust-gold"></i>Membership</a></li>
              <li className="mb-2"><a href="/events"><i className="fas fa-chevron-right me-2 text-nust-gold"></i>Events</a></li>
              <li className="mb-2"><a href="/contact"><i className="fas fa-chevron-right me-2 text-nust-gold"></i>Contact</a></li>
              <li className="mb-2"><a href="/staff/login"><i className="fas fa-chevron-right me-2 text-nust-gold"></i>Staff Login</a></li>
            </ul>
          </div>

          {/* Column 3 — Contact info */}
          <div className="col-md-4">
            <h6 className="text-white mb-3">Contact Us</h6>
            <ul className="list-unstyled small">
              <li className="mb-2">
                <i className="fas fa-map-marker-alt me-2 text-nust-gold"></i>
                NUST Campus, H-12, Islamabad
              </li>
              <li className="mb-2">
                <i className="fas fa-phone me-2 text-nust-gold"></i>
                +92 51 9085 6000
              </li>
              <li className="mb-2">
                <i className="fas fa-envelope me-2 text-nust-gold"></i>
                sports@nust.edu.pk
              </li>
              <li className="mb-2">
                <i className="fas fa-clock me-2 text-nust-gold"></i>
                Mon-Sun: 6:00 AM - 11:00 PM
              </li>
            </ul>
          </div>
        </div>

        <hr className="my-4" style={{ borderColor: 'rgba(255,255,255,0.1)' }} />
        <div className="text-center small">
          &copy; {new Date().getFullYear()} NUST Sports Complex. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
