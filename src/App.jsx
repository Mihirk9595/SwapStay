import { useState } from 'react'
import AdminDashboard from './AdminDashboard.jsx'
import DashboardApp from './dashboard/App.jsx'
import { useAuth } from './dashboard/context/AuthContext.jsx'
import './App.css'

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(
  /\/$/,
  '',
)

function App() {
  const { login, logout } = useAuth()
  const [page, setPage] = useState('auth')
  const [mode, setMode] = useState('signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function showMode(nextMode) {
    setMode(nextMode)
    setMessage('')
    setPassword('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    setIsSubmitting(true)

    try {
      const response = await fetch(`${API_URL}/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Something went wrong. Please try again.')
      }

      if (mode === 'signup') {
        setPassword('')
        showMode('login')
        setMessage('Account created. You can now log in.')
      } else {
        setEmail(result.email)
        if (result.role !== 'admin') {
          const name =
            typeof result.name === 'string' && result.name.trim()
              ? result.name
              : result.email.split('@')[0]
          const studentProfile = {
            id: result.id,
            name,
            email: result.email,
            college: 'SPIT Mumbai',
            role: 'student',
          }
          localStorage.setItem('swapstay_user', JSON.stringify(studentProfile))
          login(studentProfile)
        }
        setPage(result.role === 'admin' ? 'admin' : 'dashboard')
        setPassword('')
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to connect. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleLogout() {
    localStorage.removeItem('swapstay_user')
    logout()
    setPage('auth')
    showMode('login')
  }

  function browseAsGuest() {
    logout()
    setPage('guest')
  }

  function openLogin() {
    showMode('login')
    setPage('auth')
  }

  if (page === 'admin') {
    return <AdminDashboard email={email} onLogout={handleLogout} />
  }

  if (page === 'dashboard' || page === 'guest') {
    return (
      <DashboardApp
        onLogout={handleLogout}
        onOpenAuth={page === 'guest' ? openLogin : undefined}
      />
    )
  }

  return (
    <main className="auth-page">
      <section className="intro-panel">
        <a className="brand brand-light" href="#" onClick={(event) => event.preventDefault()}>
          <span className="brand-mark" aria-hidden="true">S</span>
          <span>SwapStay</span>
        </a>
        <div className="intro-content">
          <p className="eyebrow">A DIFFERENT WAY TO GET AWAY</p>
          <h1>Feel at home, wherever you go.</h1>
          <p className="intro-copy">
            Find a place to stay and make your next trip feel a little more like
            home.
          </p>
          <div className="stay-art" aria-hidden="true">
            <div className="sun"></div>
            <div className="art-window"></div>
            <div className="art-house">
              <div className="house-roof"></div>
              <div className="house-body">
                <span className="house-window"></span>
                <span className="house-door"></span>
              </div>
            </div>
            <div className="art-ground"></div>
          </div>
          <p className="art-caption">A new view is closer than you think.</p>
        </div>
        <p className="panel-footer">Make room for somewhere new.</p>
      </section>

      <section className="form-panel">
        <div className="auth-card">
          <p className="eyebrow">{mode === 'signup' ? 'GET STARTED' : 'WELCOME BACK'}</p>
          <h2>{mode === 'signup' ? 'Create your account' : 'Log in to SwapStay'}</h2>
          <p className="form-subtitle">
            {mode === 'signup'
              ? 'Sign up with your email and a password.'
              : 'Enter your details to continue.'}
          </p>

          <div className="mode-switch" aria-label="Account options">
            <button
              className={mode === 'signup' ? 'mode-button active' : 'mode-button'}
              type="button"
              onClick={() => showMode('signup')}
            >
              Sign up
            </button>
            <button
              className={mode === 'login' ? 'mode-button active' : 'mode-button'}
              type="button"
              onClick={() => showMode('login')}
            >
              Log in
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="email">Email address</label>
            <input
              autoComplete="email"
              id="email"
              name="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              type="email"
              value={email}
            />

            <label htmlFor="password">Password</label>
            <input
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              id="password"
              maxLength={72}
              minLength={8}
              name="password"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              required
              type="password"
              value={password}
            />
            {mode === 'signup' && (
              <p className="field-hint">Use at least 8 characters.</p>
            )}

            {message && (
              <p className="form-message" role="status">
                {message}
              </p>
            )}

            <button className="submit-button" disabled={isSubmitting} type="submit">
              {isSubmitting
                ? 'Please wait...'
                : mode === 'signup'
                  ? 'Create account'
                  : 'Log in'}
              {!isSubmitting && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <button className="browse-link" onClick={browseAsGuest} type="button">
            Home · Browse PG listings without signing in
            <span aria-hidden="true">→</span>
          </button>
        </div>
        <p className="form-footer">© 2026 SwapStay. Made for your next getaway.</p>
      </section>
    </main>
  )
}

export default App
