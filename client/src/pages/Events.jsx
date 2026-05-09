import { useEffect, useMemo, useState } from 'react'
import API from '../api/axios'

/**
 * Public events page.
 *
 * Lists every active event from MongoDB. Provides a category filter as a
 * client-side state — for small lists this is faster than re-querying.
 * For larger volumes we'd push the filter to the server via ?category=.
 */

const CATEGORY_META = {
  tournament: { label: 'Tournament', icon: 'fa-trophy', color: '#dc2626' },
  class: { label: 'Class', icon: 'fa-chalkboard-teacher', color: '#16a34a' },
  announcement: { label: 'Announcement', icon: 'fa-bullhorn', color: '#0ea5e9' },
  maintenance: { label: 'Notice', icon: 'fa-tools', color: '#ca8a04' },
}

export default function Events() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    let active = true
    API.get('/events')
      .then((res) => { if (active) setEvents(res.data) })
      .catch(() => { if (active) setError('Could not load events. Please try again later.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  // Memoize the filtered list — recomputing on every render is unnecessary
  // when only the filter or events array changed.
  const visible = useMemo(() => {
    if (filter === 'all') return events
    return events.filter((e) => e.category === filter)
  }, [events, filter])

  const categories = ['all', ...Object.keys(CATEGORY_META)]

  return (
    <div className="container py-5 fade-in">
      <div className="text-center mb-5">
        <h2 className="text-nust-blue fw-bold">Events &amp; Announcements</h2>
        <p className="text-muted">Tournaments, classes, and important notices</p>
      </div>

      {/* Category filter chips */}
      <div className="d-flex flex-wrap gap-2 justify-content-center mb-4">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            className={`btn btn-sm ${filter === c ? 'btn-nust' : 'btn-outline-nust'}`}
            onClick={() => setFilter(c)}
          >
            {c === 'all' ? 'All' : CATEGORY_META[c].label}
          </button>
        ))}
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <i className="fas fa-exclamation-triangle me-2"></i>{error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-nust-blue" role="status"></div>
        </div>
      ) : visible.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <i className="fas fa-calendar-times fa-3x mb-3"></i>
          <p>No events to show {filter !== 'all' && 'in this category'}.</p>
        </div>
      ) : (
        <div className="row g-4">
          {visible.map((ev) => (
            <EventCard key={ev._id} event={ev} />
          ))}
        </div>
      )}
    </div>
  )
}

function EventCard({ event }) {
  const meta = CATEGORY_META[event.category] || CATEGORY_META.announcement
  // Format the date here rather than in JSX so we can fall back gracefully
  // if the value is missing or malformed.
  const dateStr = event.date
    ? new Date(event.date).toLocaleDateString(undefined, {
        weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
      })
    : 'TBA'

  return (
    <div className="col-md-6 col-lg-4">
      <div className="card card-hover h-100 overflow-hidden">
        {event.image && (
          <img src={event.image} alt={event.title} style={{ height: 180, objectFit: 'cover' }} />
        )}
        <div className="card-body">
          <span
            className="badge mb-2"
            style={{ backgroundColor: meta.color, color: '#fff' }}
          >
            <i className={`fas ${meta.icon} me-1`}></i>{meta.label}
          </span>
          <h5 className="text-nust-blue fw-bold">{event.title}</h5>
          <p className="text-muted small mb-2">
            <i className="fas fa-calendar me-1"></i>{dateStr}
            {event.venue && (
              <>
                <span className="mx-2">·</span>
                <i className="fas fa-map-marker-alt me-1"></i>{event.venue}
              </>
            )}
          </p>
          <p className="card-text small">{event.description}</p>
        </div>
      </div>
    </div>
  )
}
