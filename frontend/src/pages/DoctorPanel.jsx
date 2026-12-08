import { useEffect, useState } from 'react'
import { useAuth } from '../context/useAuth.js'
import api from '../services/api.js'
import Loading from '../components/Loading.jsx'

function DoctorPanel() {
  const { user } = useAuth()
  const [doctor, setDoctor] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let isCurrent = true

    async function loadDoctor() {
      setIsLoading(true)
      setError('')

      try {
        const response = await api.get('/doctors')
        const ownDoctor = response.data.data.find((item) => item.user?.email === user?.email)

        if (!ownDoctor) {
          throw new Error('Your doctor profile could not be found.')
        }

        if (isCurrent) setDoctor(ownDoctor)
      } catch (requestError) {
        if (isCurrent) {
          setError(requestError.response?.data?.message || requestError.message || 'Doctor details could not be loaded.')
        }
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }

    loadDoctor()
    return () => {
      isCurrent = false
    }
  }, [user?.email])

  async function toggleAvailability() {
    if (!doctor || isUpdating) return

    setIsUpdating(true)
    setError('')
    setNotice('')

    try {
      const response = await api.patch(`/doctors/${doctor._id}`, {
        isAvailable: !doctor.isAvailable,
      })
      setDoctor((currentDoctor) => ({
        ...currentDoctor,
        isAvailable: response.data.data.isAvailable,
      }))
      setNotice(`Availability updated to ${response.data.data.isAvailable ? 'available' : 'unavailable'}.`)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Availability could not be updated. Please try again.')
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <section className="page-section doctor-panel">
      <div className="doctor-welcome">
        <div>
          <span className="eyebrow"><span className="eyebrow-dot" /> CLINIC WORKSPACE</span>
          <h1>Doctor dashboard</h1>
          <p className="page-subtitle">Welcome, {user?.name || 'Doctor'}. Your care workspace is ready.</p>
        </div>
        <div className="doctor-welcome-mark" aria-hidden="true">✚</div>
      </div>

      {isLoading ? (
        <Loading label="Loading doctor profile…" />
      ) : doctor && (
        <section className="availability-card" aria-labelledby="availability-heading">
          <div className="availability-copy">
            <span className="placeholder-label">PROFILE AVAILABILITY</span>
            <h2 id="availability-heading">Booking availability</h2>
            <p>Control whether patients can book appointments with you.</p>
            {notice && <p className="availability-feedback" role="status">{notice}</p>}
            {error && <p className="form-alert" role="alert">{error}</p>}
          </div>
          <div className="availability-controls">
            <span className={`availability-badge ${doctor.isAvailable ? 'available' : 'unavailable'}`}>
              {doctor.isAvailable ? 'Available' : 'Unavailable'}
            </span>
            <button
              className="button button-primary"
              type="button"
              onClick={toggleAvailability}
              disabled={isUpdating}
            >
              {isUpdating ? 'Saving…' : doctor.isAvailable ? 'Mark unavailable' : 'Set available'}
            </button>
          </div>
        </section>
      )}
      {!isLoading && error && !doctor && <p className="form-alert" role="alert">{error}</p>}

      <div className="doctor-placeholder-card">
        <div className="placeholder-icon" aria-hidden="true">◷</div>
        <div className="placeholder-copy">
          <span className="placeholder-label">APPOINTMENT WORKSPACE</span>
          <h2>Appointment status updates</h2>
          <p>
            Your appointment management tools will appear here. You’ll be able to review visits
            and move each appointment through its care status.
          </p>
          <div className="status-flow" aria-label="Appointment status flow">
            <span>Booked</span><i>→</i><span>Checked-in</span><i>→</i><span>In consultation</span><i>→</i><span>Completed</span>
          </div>
        </div>
        <span className="coming-soon-badge">Coming soon</span>
      </div>

      <div className="doctor-note">
        <span aria-hidden="true">♡</span>
        <p>This workspace is designed to keep your patients’ care clear, coordinated, and on time.</p>
      </div>
    </section>
  )
}

export default DoctorPanel
