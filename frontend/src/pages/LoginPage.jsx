import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

function getErrorMessage(error) {
  return error.response?.data?.message || 'We could not complete your request. Please try again.'
}

function LoginPage() {
  const [isRegistering, setIsRegistering] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { user, login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (!user) return

    const intendedPath = location.state?.from?.pathname
    const destination = intendedPath || (user.role === 'doctor' ? '/doctor' : '/book')
    navigate(destination, { replace: true })
  }, [user, location.state, navigate])

  function updateField(event) {
    const { name, value } = event.target
    setForm((currentForm) => ({ ...currentForm, [name]: value }))
    setFormError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    if (isRegistering && form.password.length < 8) {
      setFormError('Choose a password with at least 8 characters.')
      return
    }

    setIsSubmitting(true)

    try {
      const authData = isRegistering
        ? await register({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password,
        })
        : await login({ email: form.email.trim(), password: form.password })

      const intendedPath = location.state?.from?.pathname
      const destination = authData.user.role === 'doctor' ? '/doctor' : '/book'
      navigate(intendedPath || destination, { replace: true })
    } catch (error) {
      setFormError(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  function toggleForm() {
    setIsRegistering((currentValue) => !currentValue)
    setFormError('')
  }

  return (
    <section className="auth-page">
      <div className="auth-intro">
        <div className="eyebrow"><span className="eyebrow-dot" /> Your health, made simpler</div>
        <h1>Better care starts with a <span>better connection.</span></h1>
        <p className="auth-intro-copy">
          Find trusted doctors, choose a time that works for you, and keep your care in one calm place.
        </p>

        <div className="care-illustration" aria-hidden="true">
          <div className="illustration-orbit orbit-one" />
          <div className="illustration-orbit orbit-two" />
          <div className="illustration-cross">+</div>
          <div className="illustration-card">
            <div className="illustration-avatar">✚</div>
            <div className="illustration-lines">
              <span />
              <span />
            </div>
            <div className="illustration-check">✓</div>
          </div>
          <div className="illustration-note note-top">
            <span className="note-icon">✓</span>
            <span>Care, on your time</span>
          </div>
          <div className="illustration-note note-bottom">
            <span className="note-pulse" />
            <span>Here for your health</span>
          </div>
        </div>

        <div className="trust-row">
          <div className="trust-avatars" aria-hidden="true">
            <span>A</span><span>M</span><span>S</span><span>+</span>
          </div>
          <p>Thoughtful care, without the wait.</p>
        </div>
      </div>

      <div className="auth-card-wrap">
        <div className="auth-card">
          <div className="auth-card-heading">
            <span className="auth-card-kicker">{isRegistering ? 'GET STARTED' : 'WELCOME BACK'}</span>
            <h2>{isRegistering ? 'Create your account' : 'Sign in to MediSlot'}</h2>
            <p>
              {isRegistering
                ? 'A healthier routine is just a few details away.'
                : 'Your next step to feeling better starts here.'}
            </p>
          </div>

          <div className="auth-mode-switch" role="tablist" aria-label="Account options">
            <button
              className={!isRegistering ? 'active' : ''}
              type="button"
              role="tab"
              aria-selected={!isRegistering}
              onClick={() => setIsRegistering(false)}
            >
              Sign in
            </button>
            <button
              className={isRegistering ? 'active' : ''}
              type="button"
              role="tab"
              aria-selected={isRegistering}
              onClick={() => setIsRegistering(true)}
            >
              Create account
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {isRegistering && (
              <>
                <label className="field-label" htmlFor="name">Full name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="e.g. Alex Morgan"
                  value={form.name}
                  onChange={updateField}
                  minLength={2}
                  maxLength={80}
                  required
                />
                <label className="field-label" htmlFor="phone">Phone number <span>(optional)</span></label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="Your contact number"
                  value={form.phone}
                  onChange={updateField}
                />
              </>
            )}

            <label className="field-label" htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={updateField}
              required
            />

            <div className="label-with-note">
              <label className="field-label" htmlFor="password">Password</label>
              {isRegistering && <span>At least 8 characters</span>}
            </div>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={isRegistering ? 'new-password' : 'current-password'}
              placeholder="Enter your password"
              value={form.password}
              onChange={updateField}
              minLength={isRegistering ? 8 : undefined}
              required
            />

            {formError && <p className="form-alert" role="alert">{formError}</p>}

            <button className="button button-primary auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? 'Please wait…'
                : isRegistering
                  ? 'Create patient account'
                  : 'Sign in'}
              {!isSubmitting && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className="auth-switch-copy">
            {isRegistering ? 'Already have an account?' : 'New to MediSlot?'}{' '}
            <button type="button" onClick={toggleForm}>
              {isRegistering ? 'Sign in' : 'Create an account'}
            </button>
          </p>
          <p className="privacy-note">
            <span aria-hidden="true">▣</span> Your personal information stays private and secure.
          </p>
        </div>
        <p className="auth-help">
          Need help? <Link to="/">Contact our care team</Link>
        </p>
      </div>
    </section>
  )
}

export default LoginPage
