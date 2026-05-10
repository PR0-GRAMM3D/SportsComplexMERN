import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import API from '../api/axios'

/**
 * Public facilities listing.
 *
 * Fetches every facility from MongoDB via /api/facilities and groups them by
 * what the user can do with them (book vs. join via membership). This is what
 * makes the page "dynamic" — drop a new facility into Mongo and it shows up here.
 */

// Maps facility name -> Font Awesome icon. Keeps the JSX clean.
const FACILITY_ICON = {
  swimming: 'fa-swimming-pool',
  gym: 'fa-dumbbell',
  bowling: 'fa-bowling-ball',
  snooker: 'fa-circle',
  badminton: 'fa-feather',
  'table tennis': 'fa-table-tennis-paddle-ball',
}

const FACILITY_IMAGE = {
  swimming: '/assets/featured-pool.jpg',
  gym: '/assets/featured-gym.jpg',
  bowling: '/assets/featured-bowling.jpg',
  snooker: '/assets/facility-snooker.jpg',
  badminton: '/assets/facility-badminton.jpg',
  'table tennis': '/assets/facility-tabletennis.jpg',
}

// Friendly description per facility — fallback for ones not listed.
const FACILITY_DESCRIPTION = {
  swimming: 'Olympic-size 50m pool with 8 lanes and dedicated male/female slots.',
  gym: 'Cardio machines, free weights, and certified trainers on site.',
  bowling: 'Modern bowling lanes — Rs 200 per person per session.',
  snooker: 'Tournament-grade snooker tables for casual and competitive play.',
  badminton: 'Professional badminton courts with overhead lighting.',
  'table tennis': 'Tournament-grade tables in a temperature-controlled hall.',
}

export default function Facilities() {
  const [facilities, setFacilities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch on mount. Errors are caught and surfaced in the UI rather than
  // silently failing — we want the user to know if the API is unreachable.
  useEffect(() => {
    let active = true
    API.get('/facilities')
      .then((res) => { if (active) setFacilities(res.data.facilities || []) })
      .catch(() => { if (active) setError('Could not load facilities. Please try again later.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const bookable = facilities.filter((f) =>
    ['booking_only', 'both'].includes(f.availabilityType)
  )
  const membershipOnly = facilities.filter((f) =>
    ['membership_only', 'both'].includes(f.availabilityType)
  )

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-nust-blue" role="status"></div>
      </div>
    )
  }

  return (
    <div className="container py-5 fade-in">
      <div className="text-center mb-5">
        <h2 className="text-nust-blue fw-bold">Our Facilities</h2>
        <p className="text-muted">Everything available at NUST Sports Complex</p>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <i className="fas fa-exclamation-triangle me-2"></i>{error}
        </div>
      )}

      {/* MEMBERSHIP FACILITIES */}
      {membershipOnly.length > 0 && (
        <section className="mb-5">
          <h4 className="text-nust-blue fw-bold mb-3">
            <i className="fas fa-id-card me-2 text-nust-gold"></i>
            Membership Facilities
          </h4>
          <p className="text-muted small mb-4">
            Available with a monthly membership. Pricing depends on your user type.
          </p>
          <div className="row g-4">
            {membershipOnly.map((f) => (
              <FacilityCard key={f._id} facility={f} cta="View Membership Plans" ctaTo="/membership" />
            ))}
          </div>
        </section>
      )}

      {/* BOOKABLE FACILITIES */}
      {bookable.length > 0 && (
        <section>
          <h4 className="text-nust-blue fw-bold mb-3">
            <i className="fas fa-calendar-check me-2 text-nust-gold"></i>
            Bookable Facilities
          </h4>
          <p className="text-muted small mb-4">
            Book per session. Most are free; bowling is Rs 200 per person.
          </p>
          <div className="row g-4">
            {bookable.map((f) => (
              <FacilityCard key={f._id} facility={f} cta="Book Now" ctaTo="/booking" />
            ))}
          </div>
        </section>
      )}

      {facilities.length === 0 && !error && (
        <div className="text-center py-5 text-muted">
          <i className="fas fa-box-open fa-3x mb-3"></i>
          <p>No facilities available right now. Check back later!</p>
        </div>
      )}
    </div>
  )
}

/** Reusable card. Pulled out so the two sections above stay readable. */
function FacilityCard({ facility, cta, ctaTo }) {
  const icon = FACILITY_ICON[facility.name] || 'fa-trophy'
  const image = FACILITY_IMAGE[facility.name] || '/assets/facility-default.jpg'
  const description = FACILITY_DESCRIPTION[facility.name] || 'A great place to stay active.'

  return (
    <div className="col-md-6 col-lg-4">
      <div className="card card-hover h-100 overflow-hidden">
        <img src={image} alt={facility.name} style={{ height: 180, objectFit: 'cover' }} />
        <div className="card-body">
          <h5 className="text-nust-blue fw-bold text-capitalize">
            <i className={`fas ${icon} me-2 text-nust-gold`}></i>
            {facility.name}
          </h5>
          <p className="text-muted small">{description}</p>
          {facility.capacity && (
            <p className="text-muted small mb-3">
              <i className="fas fa-users me-1"></i>
              Capacity: {facility.capacity} units
            </p>
          )}
          <Link to={ctaTo} className="btn btn-nust btn-sm">
            <i className="fas fa-arrow-right me-1"></i>{cta}
          </Link>
        </div>
      </div>
    </div>
  )
}
