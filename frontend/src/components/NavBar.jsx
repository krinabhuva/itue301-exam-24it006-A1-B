import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

function NavBar() {
  const { user, role, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/', { replace: true })
  }

  const homePath = role === 'doctor' ? '/doctor' : role === 'patient' ? '/book' : '/'

  return (
    <header className="site-header">
      <div className="nav-inner">
        <Link className="brand" to={homePath} aria-label="MediSlot home">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
          </span>
          <span className="brand-name">Medi<span>Slot</span></span>
        </Link>

        <nav className="primary-nav" aria-label="Main navigation">
          {role === 'patient' && (
            <>
              <NavLink to="/book">Find a doctor</NavLink>
              <NavLink to="/my-appointments">My appointments</NavLink>
            </>
          )}
          {role === 'doctor' && <NavLink to="/doctor">Doctor panel</NavLink>}
        </nav>

        <div className="nav-account">
          {user ? (
            <>
              <div className="nav-user">
                <span className="user-avatar" aria-hidden="true">
                  {user.name?.charAt(0)?.toUpperCase() || 'M'}
                </span>
                <span className="nav-user-name">{user.name}</span>
              </div>
              <button className="button button-outline button-small" type="button" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <Link className="button button-primary button-small" to="/">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}

export default NavBar
