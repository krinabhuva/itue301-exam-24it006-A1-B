import { useAuth } from '../context/useAuth.js'

function DoctorPanel() {
  const { user } = useAuth()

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
