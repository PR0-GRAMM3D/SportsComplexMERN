import { useEffect, useState } from 'react'
import API, { getErrorMessage } from '../api/axios'

export default function AdminPanel() {
  const [staffList, setStaffList] = useState([])
  const [facilities, setFacilities] = useState([])
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  const [form, setForm] = useState({
    staffId: '',
    facilityId: '',
    assignmentDate: '',
    shift: 'Morning',
  })

  const [staffForm, setStaffForm] = useState({
    username: '', email: '', password: '',
    firstName: '', lastName: '', phoneNumber: '',
    facilityIds: [],
  })
  const [creatingStaff, setCreatingStaff] = useState(false)

  const load = async () => {
    try {
      const [sRes, fRes, aRes] = await Promise.all([
        API.get('/staff/admin/staff'),
        API.get('/staff/admin/facilities'),
        API.get('/staff/admin/assignments'),
      ])
      setStaffList(sRes.data.staff)
      setFacilities(fRes.data.facilities)
      setAssignments(aRes.data.assignments)
      setError('')
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load admin data'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.staffId || !form.facilityId || !form.assignmentDate || !form.shift) {
      setError('All fields are required')
      return
    }
    setSubmitting(true)
    try {
      await API.post('/staff/admin/assignments', form)
      setForm({ staffId: '', facilityId: '', assignmentDate: '', shift: 'Morning' })
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create assignment'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleCreateStaff = async (e) => {
    e.preventDefault()
    setError('')
    const missing = ['username', 'email', 'password', 'firstName', 'lastName', 'phoneNumber']
      .find((k) => !staffForm[k])
    if (missing) {
      setError(`${missing} is required`)
      return
    }
    setCreatingStaff(true)
    try {
      await API.post('/staff/admin/staff', staffForm)
      setStaffForm({
        username: '', email: '', password: '',
        firstName: '', lastName: '', phoneNumber: '',
        facilityIds: [],
      })
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create staff'))
    } finally {
      setCreatingStaff(false)
    }
  }

  const toggleStaffFacility = (id) => {
    setStaffForm((prev) => ({
      ...prev,
      facilityIds: prev.facilityIds.includes(id)
        ? prev.facilityIds.filter((x) => x !== id)
        : [...prev.facilityIds, id],
    }))
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this assignment?')) return
    setDeletingId(id)
    try {
      await API.delete(`/staff/admin/assignments/${id}`)
      setAssignments((prev) => prev.filter((a) => a._id !== id))
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete assignment'))
    } finally {
      setDeletingId(null)
    }
  }

  const formatDate = (iso) => {
    if (!iso) return '—'
    return new Date(iso).toLocaleDateString(undefined, {
      weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
    })
  }

  const pending = assignments.filter((a) => !a.isCompleted).length
  const completed = assignments.filter((a) => a.isCompleted).length

  return (
    <div className="fade-in">
      <section className="gradient-blue text-white py-4">
        <div className="container">
          <h2 className="fw-bold mb-1">
            <i className="fas fa-shield-alt me-2"></i>Admin Panel
          </h2>
          <p className="mb-0 opacity-75">Manage staff assignments across all facilities</p>
        </div>
      </section>

      <div className="container py-4">
        {error && (
          <div className="alert alert-danger d-flex justify-content-between align-items-center mb-4">
            <div><i className="fas fa-exclamation-circle me-2"></i>{error}</div>
            <button className="btn-close" onClick={() => setError('')}></button>
          </div>
        )}

        {/* Stats */}
        <div className="row g-3 mb-4">
          <div className="col-sm-4">
            <div className="card text-center p-3">
              <div className="fw-bold text-nust-blue" style={{ fontSize: '2rem' }}>{staffList.length}</div>
              <small className="text-muted">Staff Members</small>
            </div>
          </div>
          <div className="col-sm-4">
            <div className="card text-center p-3">
              <div className="fw-bold text-warning" style={{ fontSize: '2rem' }}>{pending}</div>
              <small className="text-muted">Pending Assignments</small>
            </div>
          </div>
          <div className="col-sm-4">
            <div className="card text-center p-3">
              <div className="fw-bold text-success" style={{ fontSize: '2rem' }}>{completed}</div>
              <small className="text-muted">Completed Assignments</small>
            </div>
          </div>
        </div>

        {/* Create Staff Account */}
        <div className="card p-4 mb-4">
          <h5 className="text-nust-blue fw-bold mb-3">
            <i className="fas fa-user-plus me-2"></i>Create Staff Account
          </h5>
          <form onSubmit={handleCreateStaff}>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-bold">Username</label>
                <input className="form-control" value={staffForm.username}
                  onChange={(e) => setStaffForm({ ...staffForm, username: e.target.value })} required />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold">Email</label>
                <input type="email" className="form-control" value={staffForm.email}
                  onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })} required />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold">Password</label>
                <input type="password" className="form-control" value={staffForm.password}
                  onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })} required />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold">First Name</label>
                <input className="form-control" value={staffForm.firstName}
                  onChange={(e) => setStaffForm({ ...staffForm, firstName: e.target.value })} required />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold">Last Name</label>
                <input className="form-control" value={staffForm.lastName}
                  onChange={(e) => setStaffForm({ ...staffForm, lastName: e.target.value })} required />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold">Phone Number</label>
                <input className="form-control" value={staffForm.phoneNumber}
                  onChange={(e) => setStaffForm({ ...staffForm, phoneNumber: e.target.value })} required />
              </div>
              <div className="col-12">
                <label className="form-label small fw-bold">Assigned Facilities (optional)</label>
                <div className="d-flex flex-wrap gap-2">
                  {facilities.map((f) => (
                    <label key={f._id} className="form-check d-flex align-items-center gap-1 m-0">
                      <input
                        type="checkbox"
                        className="form-check-input m-0"
                        checked={staffForm.facilityIds.includes(f._id)}
                        onChange={() => toggleStaffFacility(f._id)}
                      />
                      <span className="text-capitalize small">{f.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <button type="submit" className="btn btn-nust mt-3" disabled={creatingStaff}>
              <i className="fas fa-user-plus me-2"></i>
              {creatingStaff ? 'Creating...' : 'Create Staff Account'}
            </button>
          </form>
        </div>

        <div className="row g-4">
          {/* Create Assignment Form */}
          <div className="col-lg-4">
            <div className="card p-4 sticky-top" style={{ top: '20px' }}>
              <h5 className="text-nust-blue fw-bold mb-4">
                <i className="fas fa-plus-circle me-2"></i>Assign Task
              </h5>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-bold small">Staff Member</label>
                  <select
                    className="form-select"
                    value={form.staffId}
                    onChange={(e) => setForm({ ...form, staffId: e.target.value })}
                    required
                  >
                    <option value="">— Select Staff —</option>
                    {staffList.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.user?.firstName} {s.user?.lastName} ({s.user?.username})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold small">Facility</label>
                  <select
                    className="form-select"
                    value={form.facilityId}
                    onChange={(e) => setForm({ ...form, facilityId: e.target.value })}
                    required
                  >
                    <option value="">— Select Facility —</option>
                    {facilities.map((f) => (
                      <option key={f._id} value={f._id}>{f.name}</option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold small">Assignment Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={form.assignmentDate}
                    onChange={(e) => setForm({ ...form, assignmentDate: e.target.value })}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label fw-bold small">Shift</label>
                  <select
                    className="form-select"
                    value={form.shift}
                    onChange={(e) => setForm({ ...form, shift: e.target.value })}
                  >
                    <option value="Morning">Morning (06:00 – 12:00)</option>
                    <option value="Afternoon">Afternoon (12:00 – 18:00)</option>
                    <option value="Evening">Evening (18:00 – 23:00)</option>
                  </select>
                </div>

                <button type="submit" className="btn btn-nust w-100" disabled={submitting}>
                  <i className="fas fa-check me-2"></i>
                  {submitting ? 'Assigning...' : 'Create Assignment'}
                </button>
              </form>
            </div>
          </div>

          {/* Assignments Table */}
          <div className="col-lg-8">
            <h5 className="text-nust-blue fw-bold mb-3">
              <i className="fas fa-list me-2"></i>All Assignments
            </h5>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-nust-blue"></div>
              </div>
            ) : assignments.length === 0 ? (
              <div className="card text-center p-5">
                <i className="fas fa-clipboard fa-3x text-muted mb-3"></i>
                <p className="text-muted mb-0">No assignments yet. Use the form to create one.</p>
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {assignments.map((a) => {
                  const staffName = a.staff?.user
                    ? `${a.staff.user.firstName} ${a.staff.user.lastName}`
                    : a.staff?.user?.username || '—'
                  return (
                    <div key={a._id} className="card card-hover">
                      <div className="card-body d-flex align-items-center flex-wrap gap-3">
                        <div
                          className={`d-flex align-items-center justify-content-center rounded-circle flex-shrink-0 ${
                            a.isCompleted ? 'bg-success' : 'bg-warning'
                          }`}
                          style={{ width: 48, height: 48, color: 'white' }}
                        >
                          <i className={`fas ${a.isCompleted ? 'fa-check' : 'fa-clock'}`}></i>
                        </div>

                        <div className="flex-grow-1">
                          <div className="fw-bold text-nust-blue">{staffName}</div>
                          <div className="text-muted small">
                            <i className="fas fa-dumbbell me-1"></i>
                            <span className="text-capitalize me-3">{a.facility?.name || '—'}</span>
                            <i className="fas fa-calendar me-1"></i>
                            {formatDate(a.assignmentDate)}
                            <span className="ms-3">
                              <i className="fas fa-sun me-1"></i>{a.shift}
                            </span>
                          </div>
                        </div>

                        <div className="d-flex align-items-center gap-2">
                          <span className={`badge ${a.isCompleted ? 'bg-success' : 'bg-warning text-dark'}`}>
                            {a.isCompleted ? 'Completed' : 'Pending'}
                          </span>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(a._id)}
                            disabled={deletingId === a._id}
                            title="Delete assignment"
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
