import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * Home / public landing page.
 *
 * Static content (announcements, timings, testimonials) is held in the constants
 * below so the JSX stays scannable and copy edits land in one place.
 *
 * All images are served from /public/assets/ — drop the matching files into
 * client/public/assets/ and they'll be picked up automatically by Vite.
 */

const ANNOUNCEMENTS = [
  {
    title: 'Annual Swimming Competition',
    date: 'June 15, 2024',
    description: 'Register now for the annual swimming competition. Open to all NUST community members.',
    image: '/assets/announcement-swimming.jpg',
    badge: 'Event',
  },
  {
    title: 'Cricket Tournament',
    date: 'July 10, 2024',
    description: 'Inter-department cricket tournament returns. Form your team of 11 and register today.',
    image: '/assets/announcement-cricket.jpg',
    badge: 'Tournament',
  },
  {
    title: 'Pool Maintenance Notice',
    date: 'May 20-22, 2024',
    description: 'Swimming pool will be closed for routine maintenance. We apologise for the inconvenience.',
    image: '/assets/announcement-maintenance.jpg',
    badge: 'Notice',
  },
]

const FACILITY_TIMINGS = [
  {
    icon: 'fa-swimming-pool',
    color: '#0ea5e9',
    name: 'Swimming Pool',
    slots: [
      { label: 'Male', time: '6:00 AM - 12:00 PM, 4:00 PM - 8:00 PM' },
      { label: 'Female', time: '12:00 PM - 4:00 PM' },
    ],
    note: 'Swim cap and proper swimwear required',
  },
  {
    icon: 'fa-dumbbell',
    color: '#dc2626',
    name: 'Gym',
    slots: [{ label: 'Daily', time: '6:00 AM - 11:00 PM' }],
    note: 'Sports attire and clean shoes required',
  },
  {
    icon: 'fa-table-tennis-paddle-ball',
    color: '#16a34a',
    name: 'Indoor Courts',
    slots: [{ label: 'Daily', time: '8:00 AM - 10:00 PM' }],
    note: 'Court shoes only — no street footwear',
  },
  {
    icon: 'fa-bowling-ball',
    color: '#ca8a04',
    name: 'Bowling Alley',
    slots: [{ label: 'Daily', time: '12:00 PM - 11:00 PM' }],
    note: 'Bowling shoes provided at reception',
  },
]

const TESTIMONIALS = [
  {
    name: 'Ali Raza',
    role: 'Student, SEECS',
    quote: 'The pool is world-class and the staff are incredibly friendly. I swim every morning before class!',
  },
  {
    name: 'Dr. Sara Khan',
    role: 'Faculty, NBS',
    quote: 'The gym equipment is top-notch. Best part of my day is unwinding here after lectures.',
  },
  {
    name: 'Hamza Tariq',
    role: 'Alumni',
    quote: 'I bring my family on weekends — bowling alley is a hit with the kids. Truly a community space.',
  },
]

export default function Home() {
  const { user } = useAuth()
  return (
    <div className="fade-in">
      {/* HERO */}
      <section
        className="position-relative text-white"
        style={{
          backgroundImage: 'url(/assets/hero-bg.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          minHeight: '500px',
        }}
      >
        <div className="hero-overlay position-absolute top-0 start-0 w-100 h-100"></div>
        <div className="container position-relative py-5" style={{ minHeight: '500px' }}>
          <div className="row align-items-center" style={{ minHeight: '500px' }}>
            <div className="col-lg-8">
              <h1 className="display-3 fw-bold mb-3">NUST Sports Complex</h1>
              <p className="lead mb-4" style={{ maxWidth: '600px' }}>
                World-class sports facilities for the NUST community. Stay fit, compete, and
                build lifelong friendships.
              </p>
              <div className="d-flex gap-3 flex-wrap">
                <Link to="/booking" className="btn btn-nust-gold btn-lg">
                  <i className="fas fa-calendar-check me-2"></i>Book a Facility
                </Link>
                {!user && (
                  <Link to="/register" className="btn btn-light btn-lg text-nust-blue fw-semibold">
                    <i className="fas fa-user-plus me-2"></i>Join Today
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ANNOUNCEMENTS */}
      <section className="container py-5">
        <div className="text-center mb-5">
          <h2 className="text-nust-blue fw-bold">Latest Announcements</h2>
          <p className="text-muted">Stay updated with events, tournaments, and notices</p>
        </div>
        <div className="row g-4">
          {ANNOUNCEMENTS.map((a) => (
            <div className="col-md-4" key={a.title}>
              <div className="card card-hover h-100 overflow-hidden">
                <img src={a.image} alt={a.title} style={{ height: 200, objectFit: 'cover' }} />
                <div className="card-body">
                  <span className="badge bg-nust-gold mb-2">{a.badge}</span>
                  <h5 className="card-title text-nust-blue fw-bold">{a.title}</h5>
                  <p className="text-muted small mb-2">
                    <i className="fas fa-calendar me-1"></i>{a.date}
                  </p>
                  <p className="card-text">{a.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FACILITY TIMINGS */}
      <section className="bg-light py-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="text-nust-blue fw-bold">Facility Timings</h2>
            <p className="text-muted">Plan your visit — all facilities open daily</p>
          </div>
          <div className="row g-4">
            {FACILITY_TIMINGS.map((f) => (
              <div className="col-md-6 col-lg-3" key={f.name}>
                <div className="card card-hover h-100">
                  {/* Top color bar matches the facility's themed color */}
                  <div className="facility-card-top" style={{ backgroundColor: f.color }}></div>
                  <div className="card-body text-center">
                    <i className={`fas ${f.icon} fa-3x mb-3`} style={{ color: f.color }}></i>
                    <h5 className="text-nust-blue fw-bold">{f.name}</h5>
                    <div className="mb-3">
                      {f.slots.map((s) => (
                        <div key={s.label} className="small mb-1">
                          <strong>{s.label}:</strong>
                          <div className="text-muted">{s.time}</div>
                        </div>
                      ))}
                    </div>
                    <div className="text-muted small fst-italic">
                      <i className="fas fa-info-circle me-1"></i>{f.note}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED FACILITIES */}
      <section className="container py-5">
        <div className="text-center mb-5">
          <h2 className="text-nust-blue fw-bold">Featured Facilities</h2>
          <p className="text-muted">State-of-the-art venues for every sport</p>
        </div>

        {/* Top row: 2 large cards */}
        <div className="row g-4 mb-4">
          <div className="col-md-6">
            <div className="card card-hover h-100 overflow-hidden">
              <img
                src="/assets/featured-pool.jpg"
                alt="Olympic Pool"
                style={{ height: 280, objectFit: 'cover' }}
              />
              <div className="card-body">
                <h4 className="text-nust-blue fw-bold">
                  <i className="fas fa-swimming-pool me-2"></i>Olympic-size Pool
                </h4>
                <p>
                  50-metre 8-lane Olympic-size pool with separate male and female slots.
                  Perfect for laps, training, or just unwinding.
                </p>
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div className="card card-hover h-100 overflow-hidden">
              <img
                src="/assets/featured-gym.jpg"
                alt="Gym"
                style={{ height: 280, objectFit: 'cover' }}
              />
              <div className="card-body">
                <h4 className="text-nust-blue fw-bold">
                  <i className="fas fa-dumbbell me-2"></i>State-of-the-Art Gym
                </h4>
                <p>
                  Fully equipped gym with cardio machines, free weights, and strength stations.
                  Open 17 hours a day.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom row: 3 smaller cards */}
        <div className="row g-4">
          <div className="col-md-4">
            <div className="card card-hover h-100 overflow-hidden">
              <img
                src="/assets/featured-courts.jpg"
                alt="Indoor Courts"
                style={{ height: 200, objectFit: 'cover' }}
              />
              <div className="card-body">
                <h5 className="text-nust-blue fw-bold">
                  <i className="fas fa-table-tennis-paddle-ball me-2"></i>Indoor Courts
                </h5>
                <p className="small">Badminton, table tennis, and squash courts available daily.</p>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card card-hover h-100 overflow-hidden">
              <img
                src="/assets/featured-bowling.jpg"
                alt="Bowling Alley"
                style={{ height: 200, objectFit: 'cover' }}
              />
              <div className="card-body">
                <h5 className="text-nust-blue fw-bold">
                  <i className="fas fa-bowling-ball me-2"></i>Bowling Alley
                </h5>
                <p className="small">Modern lanes for casual fun or competitive matches.</p>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card card-hover h-100 overflow-hidden">
              <img
                src="/assets/featured-squash.jpg"
                alt="Squash Courts"
                style={{ height: 200, objectFit: 'cover' }}
              />
              <div className="card-body">
                <h5 className="text-nust-blue fw-bold">
                  <i className="fas fa-square me-2"></i>Squash Courts
                </h5>
                <p className="small">Professional-grade squash courts with glass back walls.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MEMBERSHIP CTA */}
      <section className="gradient-blue text-white py-5">
        <div className="container text-center">
          <h2 className="fw-bold mb-3">Join NUST Sports Complex Today</h2>
          <p className="lead mb-4">
            Get unlimited access to our facilities with flexible membership plans tailored to your needs.
          </p>
          <Link to="/membership" className="btn btn-nust-gold btn-lg">
            <i className="fas fa-id-card me-2"></i>Become a Member
          </Link>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="container py-5">
        <div className="text-center mb-5">
          <h2 className="text-nust-blue fw-bold">What Our Members Say</h2>
        </div>
        <div className="row g-4">
          {TESTIMONIALS.map((t) => (
            <div className="col-md-4" key={t.name}>
              <div className="card card-hover h-100">
                <div className="card-body text-center">
                  <i className="fas fa-quote-left fa-2x text-nust-gold mb-3"></i>
                  <p className="fst-italic">{t.quote}</p>
                  <div className="mt-3">
                    <strong className="text-nust-blue d-block">{t.name}</strong>
                    <small className="text-muted">{t.role}</small>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
