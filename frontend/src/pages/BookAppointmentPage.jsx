import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api.js'
import Loading from '../components/Loading.jsx'

const timeSlots = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
]

function getLocalDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatFee(fee) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(fee) || 0)
}

function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([])
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(true)
  const [isBooking, setIsBooking] = useState(false)
  const [apiError, setApiError] = useState('')
  const [formError, setFormError] = useState('')
  const [bookingNumber, setBookingNumber] = useState('')
  const [form, setForm] = useState({
    doctorId: '',
    date: '',
    timeSlot: '',
    visitType: 'normal',
  })

  useEffect(() => {
    let isCurrent = true

    async function loadDoctors() {
      setIsLoadingDoctors(true)

      try {
        const response = await api.get('/doctors')
        if (isCurrent) setDoctors(response.data.data || [])
      } catch (error) {
        if (isCurrent) {
          setApiError(error.response?.data?.message || 'Doctors could not be loaded. Please try again.')
        }
      } finally {
        if (isCurrent) setIsLoadingDoctors(false)
      }
    }

    loadDoctors()
    return () => {
      isCurrent = false
    }
  }, [])

  const selectedDoctor = doctors.find((doctor) => doctor._id === form.doctorId)
  const calculatedFee = useMemo(() => {
    if (!selectedDoctor) return 0
    return form.visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
  }, [selectedDoctor, form.visitType])

  function updateField(event) {
    const { name, value } = event.target
    setForm((currentForm) => ({ ...currentForm, [name]: value }))
    setFormError('')
    setApiError('')
    setBookingNumber('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    setApiError('')
    setBookingNumber('')

    if (!form.doctorId || !form.date || !form.timeSlot || !form.visitType) {
      setFormError('Choose a doctor, date, time, and visit type to continue.')
      return
    }

    if (selectedDoctor && !selectedDoctor.isAvailable) {
      setApiError('This doctor is currently unavailable. Please choose another doctor.')
      return
    }

    setIsBooking(true)

    try {
      const response = await api.post('/appointments', {
        doctorId: form.doctorId,
        date: form.date,
        timeSlot: form.timeSlot,
        appointmentType: form.visitType,
      })
      setBookingNumber(response.data.data.appointmentNo)
    } catch (error) {
      setApiError(error.response?.data?.message || 'Your appointment could not be booked. Please try again.')
    } finally {
      setIsBooking(false)
    }
  }

  return (
    <section className="page-section booking-page">
      <div className="page-heading-row">
        <div>
          <span className="eyebrow"><span className="eyebrow-dot" /> BOOK A VISIT</span>
          <h1>Find care that works for you</h1>
          <p className="page-subtitle">Choose your doctor and a convenient appointment time.</p>
        </div>
        <Link className="text-link" to="/my-appointments">View my appointments <span>→</span></Link>
      </div>

      <div className="booking-layout">
        <div className="booking-main-card">
          {isLoadingDoctors ? (
            <Loading label="Finding available doctors…" />
          ) : (
            <form className="booking-form" onSubmit={handleSubmit}>
              <div className="form-section-heading">
                <span className="step-number">01</span>
                <div>
                  <h2>Tell us what you need</h2>
                  <p>Your care journey begins with a few details.</p>
                </div>
              </div>

              {doctors.length === 0 && !apiError && (
                <div className="empty-notice">No doctors are available right now. Please check back soon.</div>
              )}

              <div className="form-field">
                <label className="field-label" htmlFor="doctorId">Choose a doctor</label>
                <select
                  id="doctorId"
                  name="doctorId"
                  value={form.doctorId}
                  onChange={updateField}
                  required
                  disabled={doctors.length === 0}
                >
                  <option value="">Select a doctor</option>
                  {doctors.map((doctor) => (
                    <option key={doctor._id} value={doctor._id} disabled={!doctor.isAvailable}>
                      {doctor.name} · {doctor.specialization} · {formatFee(doctor.consultationFee)}
                      {!doctor.isAvailable ? ' · Unavailable' : ''}
                    </option>
                  ))}
                </select>
                {selectedDoctor && (
                  <span className="field-hint">
                    {selectedDoctor.specialization}
                    {selectedDoctor.isAvailable ? ' · Available for booking' : ' · Currently unavailable'}
                  </span>
                )}
              </div>

              <div className="form-grid-two">
                <div className="form-field">
                  <label className="field-label" htmlFor="date">Appointment date</label>
                  <input
                    id="date"
                    name="date"
                    type="date"
                    min={getLocalDate()}
                    value={form.date}
                    onChange={updateField}
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="field-label" htmlFor="timeSlot">Available time</label>
                  <select
                    id="timeSlot"
                    name="timeSlot"
                    value={form.timeSlot}
                    onChange={updateField}
                    required
                  >
                    <option value="">Choose a time</option>
                    {timeSlots.map((timeSlot) => (
                      <option key={timeSlot} value={timeSlot}>{timeSlot}</option>
                    ))}
                  </select>
                </div>
              </div>

              <fieldset className="visit-type-fieldset">
                <legend className="field-label">How would you like to meet?</legend>
                <div className="visit-type-options">
                  <label className={`visit-option ${form.visitType === 'normal' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="visitType"
                      value="normal"
                      checked={form.visitType === 'normal'}
                      onChange={updateField}
                    />
                    <span className="visit-option-icon" aria-hidden="true">⌂</span>
                    <span className="visit-option-copy">
                      <strong>In-person</strong>
                      <small>Visit the clinic</small>
                    </span>
                    <span className="radio-indicator" />
                  </label>
                  <label className={`visit-option ${form.visitType === 'video' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="visitType"
                      value="video"
                      checked={form.visitType === 'video'}
                      onChange={updateField}
                    />
                    <span className="visit-option-icon video-icon" aria-hidden="true">▻</span>
                    <span className="visit-option-copy">
                      <strong>Video visit</strong>
                      <small>Meet from anywhere</small>
                    </span>
                    <span className="radio-indicator" />
                  </label>
                </div>
              </fieldset>

              {formError && <p className="form-alert" role="alert">{formError}</p>}
              {apiError && <p className="form-alert" role="alert">{apiError}</p>}
              {bookingNumber && (
                <div className="success-alert" role="status">
                  <span className="success-check">✓</span>
                  <span>
                    <strong>Your appointment is booked.</strong>
                    <small>Confirmation number: {bookingNumber}</small>
                  </span>
                </div>
              )}

              <div className="booking-submit-row">
                <p><span aria-hidden="true">⌑</span> Your information is private and secure.</p>
                <button className="button button-primary" type="submit" disabled={isBooking || doctors.length === 0}>
                  {isBooking ? 'Booking…' : 'Confirm appointment'}
                  {!isBooking && <span aria-hidden="true">→</span>}
                </button>
              </div>
            </form>
          )}
        </div>

        <aside className="booking-summary">
          <div className="summary-top">
            <span className="summary-icon" aria-hidden="true">✚</span>
            <span className="summary-label">APPOINTMENT SUMMARY</span>
          </div>
          <h2>Your visit</h2>
          <div className="summary-doctor">
            <span className="summary-doctor-avatar">{selectedDoctor?.name?.charAt(0) || 'M'}</span>
            <span>
              <strong>{selectedDoctor?.name || 'Choose a doctor'}</strong>
              <small>{selectedDoctor?.specialization || 'Your care, your choice'}</small>
            </span>
          </div>
          <div className="summary-divider" />
          <div className="summary-line">
            <span>Visit type</span>
            <strong>{form.visitType === 'video' ? 'Video visit' : 'In-person'}</strong>
          </div>
          <div className="summary-line">
            <span>Date &amp; time</span>
            <strong>{form.date && form.timeSlot ? `${form.date} · ${form.timeSlot}` : 'Not selected'}</strong>
          </div>
          <div className="summary-divider" />
          <div className="summary-total">
            <span>Estimated fee</span>
            <strong>{selectedDoctor ? formatFee(calculatedFee) : '—'}</strong>
          </div>
          {form.visitType === 'video' && selectedDoctor && (
            <p className="video-discount">Video visits include a 20% fee reduction.</p>
          )}
          <div className="summary-support">
            <span aria-hidden="true">♡</span>
            <p>Need help choosing? Our care team is here to support you.</p>
          </div>
        </aside>
      </div>
    </section>
  )
}

export default BookAppointmentPage
