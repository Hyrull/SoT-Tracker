import React, { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { useToast } from '../../contexts/ToastContext'
import { login as loginService } from '../../services/auth';
import './Login.scss'
import { useUser } from '../../contexts/UserContext';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { token: currentToken, login } = useUser()

  // already logged in, nothing to do here
  if (currentToken) return <Navigate to='/commendations' replace />

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (submitting) return

    setSubmitting(true)
    try {
      const { success, token, error } = await loginService(email, password)

      if (success && token) {
        login(token)
        navigate('/commendations')
      } else {
        showToast(error || 'Invalid email or password', 'error')
      }
    } finally {
      setSubmitting(false)
    }
  }

return (
  <section className='form-page'>
    <h2>Log in</h2>
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="email">Email</label>
        <input
          type="email"
          id="email"
          autoComplete="username"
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
          autoComplete="current-password"
          value={password}
          placeholder='"ShroudedGhostIsReal1985"'
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      <button type="submit" disabled={submitting}>Log in</button>
    </form>
  <p className='signup-here'>
    Don't have an account? You can{' '}
    <Link to="/signup" className="signup-link">sign up here</Link>
  </p>
  </section>
)
}

export default Login