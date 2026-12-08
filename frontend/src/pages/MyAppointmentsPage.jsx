import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AppointmentCard from '../components/AppointmentCard.jsx'
import Loading from '../components/Loading.jsx'
import { useAuth } from '../context/useAuth.js'
import api from '../services/api.js'

const statusOptions = [
  ['all', 'All statuses'],
  ['booked', 'Booked'],
  ['checked-in', 'Checked-in'],
  ['in-consultation', 'In-consultation'],
  ['completed', 'Completed'],
  ['cancelled', 'Cancelled'],
]

function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([])
  const [statusFilter, setStatusFilter] = useState('all')
  const [visitFilter, setVisitFilter] = useState('all')
  const [isLoading, setIsLoading] = useState(true)
  const [loadingError, setLoadingError] = useState('')
  const [actionError, setActionError] = useState('')
  const [cancellingNumber, setCancellingNumber] = useState('')
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleUnauthorized = useCallback(() => {
    logout()
    navigate('/', { replace: true })
  }, [logout, navigate])

  useEffect(() => {
    let isCurrent = true

    async function loadAppointments() {
      setIsLoading(true)
      setLoadingError('')

      try {
        const response = await api.get('/appointments/my')
        if (isCurrent) setAppointments(response.data.data || [])
      } catch (error) {
        if (error.response?.status === 401) {
          handleUnauthorized()
        } else if (isCurrent) {
          setLoadingError(error.response?.data?.message || 'Appointments could not be loaded. Please try again.')
        }
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }

    loadAppointments()
    return () => {
      isCurrent = false
    }
  }, [handleUnauthorized])

  const filteredAppointments = useMemo(() => appointments.filter((appointment) => {
    const matchesStatus = statusFilter === 'all' || appointment.status === statusFilter
    const visitType = appointment.appointmentType === 'video' ? 'video' : 'in-person'
    const matchesVisit = visitFilter === 'all' || visitType === visitFilter
    return matchesStatus && matchesVisit
  }), [appointments, statusFilter, visitFilter])

  const handleCancel = useCallback(async (appointmentNo) => {
    const appointment = appointments.find((item) => item.appointmentNo === appointmentNo)
    if (!appointment) return

    setCancellingNumber(appointmentNo)
    setActionError('')

    try {
      const response = await api.patch(`/appointments/${appointment._id}/cancel`)
      const updatedAppointment = response.data.data

      setAppointments((currentAppointments) => currentAppointments.map((item) => (
        item._id === updatedAppointment._id
          ? { ...item, ...updatedAppointment, doctor: item.doctor }
          : item
      )))
    } catch (error) {
      if (error.response?.status === 401) {
        handleUnauthorized()
      } else {
        setActionError(error.response?.data?.message || 'The appointment could not be cancelled.')
      }
    } finally {
      setCancellingNumber('')
    }
  }, [appointments, handleUnauthorized])

  return (
    <section className="page-section appointments-page">
      <div className="page-heading-row">
        <div>
          <span className="eyebrow"><span className="eyebrow-dot" /> YOUR CARE, IN ONE PLACE</span>
          <h1>My appointments</h1>
          <p className="page-subtitle">Review your upcoming visits and appointment history.</p>
        </div>
        <div className="appointment-count">
          <span className="count-number">{appointments.length}</span>
          <span>Total visits</span>
        </div>
      </div>

      <div className="filter-bar">
        <div className="filter-title">
          <span className="filter-icon" aria-hidden="true">☷</span>
          <strong>Filter appointments</strong>
        </div>
        <div className="filter-controls">
          <label>
            <span>Status</span>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              {statusOptions.map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Visit type</span>
            <select value={visitFilter} onChange={(event) => setVisitFilter(event.target.value)}>
              <option value="all">All visit types</option>
              <option value="in-person">In-person</option>
              <option value="video">Video</option>
            </select>
          </label>
        </div>
      </div>

      {actionError && <p className="form-alert page-alert" role="alert">{actionError}</p>}
      {isLoading && <Loading label="Loading your appointments…" />}
      {!isLoading && loadingError && (
        <div className="error-panel" role="alert">
          <span className="error-icon">!</span>
          <div>
            <strong>We couldn’t load your appointments</strong>
            <p>{loadingError}</p>
          </div>
        </div>
      )}
      {!isLoading && !loadingError && filteredAppointments.length > 0 && (
        <div className="appointment-list">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id}
              appointmentNo={appointment.appointmentNo}
              doctorName={appointment.doctor?.name}
              date={appointment.date}
              timeSlot={appointment.timeSlot}
              visitType={appointment.appointmentType}
              status={appointment.status}
              fee={appointment.fee}
              onCancel={handleCancel}
              cancelDisabled={cancellingNumber === appointment.appointmentNo}
            />
          ))}
        </div>
      )}
      {!isLoading && !loadingError && filteredAppointments.length === 0 && (
        <div className="empty-state">
          <span className="empty-state-icon" aria-hidden="true">✚</span>
          <h2>{appointments.length === 0 ? 'Your care journey starts here' : 'No visits match these filters'}</h2>
          <p>
            {appointments.length === 0
              ? 'When you book a visit, you’ll find all the details here.'
              : 'Try a different status or visit type to see your appointments.'}
          </p>
          {appointments.length === 0 && (
            <Link className="button button-primary" to="/book">Book an appointment <span>→</span></Link>
          )}
        </div>
      )}
    </section>
  )
}

export default MyAppointmentsPage
