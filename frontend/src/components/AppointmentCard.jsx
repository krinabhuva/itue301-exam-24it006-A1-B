function formatDate(date) {
  if (!date) return 'Date unavailable'

  const datePart = String(date).slice(0, 10)
  const [year, month, day] = datePart.split('-')

  if (!year || !month || !day) return datePart
  return `${day}/${month}/${year}`
}

function formatStatus(status) {
  return String(status || 'booked')
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('-')
}

function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
  cancelDisabled = false,
}) {
  const normalizedVisitType = visitType === 'video' ? 'video' : 'in-person'
  const statusClass = String(status || 'booked')

  return (
    <article className="appointment-card">
      <div className="appointment-card-top">
        <div className="appointment-doctor">
          <span className="doctor-avatar" aria-hidden="true">
            {doctorName?.charAt(0)?.toUpperCase() || 'D'}
          </span>
          <div>
            <h3>{doctorName || 'Clinic doctor'}</h3>
            <p className="appointment-number">Appointment {appointmentNo}</p>
          </div>
        </div>
        <span className={`status-badge status-${statusClass}`}>
          <span className="status-dot" />
          {formatStatus(status)}
        </span>
      </div>

      <div className="appointment-details">
        <div className="detail-item">
          <span className="detail-label">Date</span>
          <span className="detail-value">{formatDate(date)}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Time</span>
          <span className="detail-value">{timeSlot || '—'}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Visit type</span>
          <span className="detail-value visit-value">
            {normalizedVisitType === 'video' && <span className="video-tag">VIDEO</span>}
            {normalizedVisitType === 'video' ? 'Video visit' : 'In-person'}
          </span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Consultation fee</span>
          <span className="detail-value fee-value">
            {new Intl.NumberFormat('en-IN', {
              style: 'currency',
              currency: 'INR',
              maximumFractionDigits: 0,
            }).format(Number(fee) || 0)}
          </span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="appointment-card-actions">
          <button
            className="button button-danger-quiet button-small"
            type="button"
            onClick={() => onCancel?.(appointmentNo)}
            disabled={cancelDisabled}
          >
            {cancelDisabled ? 'Cancelling…' : 'Cancel appointment'}
          </button>
        </div>
      )}
    </article>
  )
}

export default AppointmentCard
