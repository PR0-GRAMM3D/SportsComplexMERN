import { useState } from 'react'
import API from '../api/axios'
import { getErrorMessage } from '../api/axios'

/**
 * Contact page — public, no login required.
 *
 * Submits to POST /api/contact, which stores the message in MongoDB.
 * On success we replace the form with a thank-you confirmation rather
 * than just clearing the fields, so the user sees clear feedback.
 */
export default function Contact() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await API.post('/contact', form)
      setSubmitted(true)
    } catch (err) {
      setError(getErrorMessage(err, 'Could not send your message. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container py-5 fade-in">
      <div className="text-center mb-5">
        <h2 className="text-nust-blue fw-bold">Get In Touch</h2>
        <p className="text-muted">
          Have a question or feedback? We&apos;d love to hear from you.
        </p>
      </div>

      <div className="row g-4">
        {/* CONTACT INFO */}
        <div className="col-lg-5">
          <div className="card h-100 p-4">
            <h5 className="text-nust-blue fw-bold mb-4">Contact Information</h5>

            <ContactRow icon="fa-map-marker-alt" label="Address">
              NUST Campus, H-12<br />Islamabad, Pakistan
            </ContactRow>
            <ContactRow icon="fa-phone" label="Phone">
              +92 51 9085 6000
            </ContactRow>
            <ContactRow icon="fa-envelope" label="Email">
              sports@nust.edu.pk
            </ContactRow>
            <ContactRow icon="fa-clock" label="Hours">
              Monday – Sunday<br />6:00 AM – 11:00 PM
            </ContactRow>

            <hr />
            <p className="text-muted small mb-2">Follow us on social media</p>
            <div className="d-flex gap-3">
              <a href="#" className="text-nust-blue"><i className="fab fa-facebook fa-lg"></i></a>
              <a href="#" className="text-nust-blue"><i className="fab fa-twitter fa-lg"></i></a>
              <a href="#" className="text-nust-blue"><i className="fab fa-instagram fa-lg"></i></a>
              <a href="#" className="text-nust-blue"><i className="fab fa-youtube fa-lg"></i></a>
            </div>
          </div>
        </div>

        {/* FORM */}
        <div className="col-lg-7">
          <div className="card p-4">
            <h5 className="text-nust-blue fw-bold mb-4">Send Us a Message</h5>

            {submitted ? (
              <div className="text-center py-5">
                <i className="fas fa-check-circle fa-4x text-success mb-3"></i>
                <h5 className="fw-bold">Thanks for reaching out!</h5>
                <p className="text-muted">
                  Your message has been received. We&apos;ll get back to you within
                  one business day.
                </p>
                <button
                  type="button"
                  className="btn btn-outline-nust mt-2"
                  onClick={() => {
                    // Reset the form so the user can send another message
                    // without reloading the page.
                    setForm({ name: '', email: '', subject: '', message: '' })
                    setSubmitted(false)
                  }}
                >
                  Send Another
                </button>
              </div>
            ) : (
              <>
                {error && (
                  <div className="alert alert-danger d-flex align-items-start" role="alert">
                    <i className="fas fa-exclamation-circle me-2 mt-1"></i>
                    <div className="flex-grow-1">{error}</div>
                    <button
                      type="button"
                      className="btn-close ms-2"
                      onClick={() => setError('')}
                    ></button>
                  </div>
                )}

                <form onSubmit={onSubmit} noValidate>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Your Name</label>
                      <input
                        name="name" type="text" className="form-control" required
                        value={form.name} onChange={onChange}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Email</label>
                      <input
                        name="email" type="email" className="form-control" required
                        value={form.email} onChange={onChange}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Subject</label>
                      <input
                        name="subject" type="text" className="form-control" required
                        value={form.subject} onChange={onChange}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Message</label>
                      <textarea
                        name="message" rows="5" className="form-control" required
                        value={form.message} onChange={onChange}
                      ></textarea>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="btn btn-nust mt-4 w-100"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <><span className="spinner-border spinner-border-sm me-2"></span>Sending...</>
                    ) : (
                      <><i className="fas fa-paper-plane me-2"></i>Send Message</>
                    )}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/** Single row in the contact-info column. Keeps the JSX above flat. */
function ContactRow({ icon, label, children }) {
  return (
    <div className="d-flex mb-3">
      <div
        className="d-flex align-items-center justify-content-center bg-nust-blue text-white rounded-circle me-3 flex-shrink-0"
        style={{ width: 40, height: 40 }}
      >
        <i className={`fas ${icon}`}></i>
      </div>
      <div>
        <div className="fw-bold text-nust-blue small">{label}</div>
        <div className="text-muted small">{children}</div>
      </div>
    </div>
  )
}
