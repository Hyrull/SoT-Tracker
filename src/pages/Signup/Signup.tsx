import React, { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router';
import { useToast } from '../../contexts/ToastContext'
import { useUser } from '../../contexts/UserContext'
import { signup as signupService } from '../../services/auth';
import './Signup.scss'

const PASSWORD_MIN = 6 // will go up to 8 once the backend does
const PASSWORD_MAX = 72 // bcrypt silently truncates beyond 72 bytes (backend checks bytes, this is chars)

const Signup: React.FC = () => {
  const [nickname, setNickname] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordCheck, setPasswordCheck] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { showToast } = useToast()
  const { token } = useUser()
  const navigate = useNavigate()

  // already logged in, nothing to do here
  if (token) return <Navigate to='/commendations' replace />

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (submitting) return

    if (password !== passwordCheck) {
      showToast('Passwords do not match!', 'error')
      return
    }

    setSubmitting(true)
    try {
      const { success, message, error } = await signupService(nickname, email, password)

      if (success) {
        showToast(message || 'Account created successfully! Please login now.', 'success')
        navigate('/login')
      } else showToast(error || 'Error creating the account', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className='form-page'>
      <h2>Sign Up</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="nickname">Nickname</label>
          <input
            type="text"
            id="nickname"
            autoComplete="nickname"
            value={nickname}
            placeholder="ThreeSheetsNeate"
            onChange={(e) => setNickname(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            autoComplete="email"
            value={email}
            placeholder="joe.neate@rare.sot"
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
            <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            autoComplete="new-password"
            minLength={PASSWORD_MIN}
            maxLength={PASSWORD_MAX}
            value={password}
            placeholder='"ShroudedGhostIsReal1985"'
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <small className="password-rules">
            At least {PASSWORD_MIN} characters, with one capital letter and one digit.
          </small>
        </div>
        <div className="form-group">
            <label htmlFor="password-check">Confirm password</label>
          <input
            type="password"
            id="password-check"
            autoComplete="new-password"
            minLength={PASSWORD_MIN}
            maxLength={PASSWORD_MAX}
            value={passwordCheck}
            placeholder='"ShroudedGhostIsReal1985"'
            onChange={(e) => setPasswordCheck(e.target.value)}
            required
          />
        </div>
        {/* new tab so the half-filled form isn't lost */}
        <p className="privacy-note">
          There's no password recovery, so don't lose it. Here's{' '}
          <Link to="/privacy" target="_blank" rel="noopener noreferrer">exactly what I store and why</Link>.
        </p>
        <button type="submit" disabled={submitting}>Sign Up</button>
      </form>
    </section>
  )
}

export default Signup;