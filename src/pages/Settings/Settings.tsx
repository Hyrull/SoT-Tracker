import React, { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import externalLinkIcon from '/assets/img/icons/external_link.svg'
import RatInfoModal from './Components/RatInfoModal'
import { useToast } from '../../contexts/ToastContext'
import { useUser } from '../../contexts/UserContext'
import { refreshEmblems } from '../../services/emblems'
import { updateRatToken } from '../../services/ratToken';
import { deleteUser as deleteUserService } from '../../services/user'

import './Settings.scss'

const Settings: React.FC = () => {
  const [ratToken, setRatToken] = useState('')
  const [password, setPassword] = useState('')
  const location = useLocation()
  // the "RAT expired" toast on the commendations page sends people here with the instructions already open
  const [isRatModalOpen, setIsRatModalOpen] = useState(() => !!(location.state as { openRatHelp?: boolean } | null)?.openRatHelp)
  const [busy, setBusy] = useState(false) // one flag for all three buttons, only one request at a time
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { token, logout, refreshScore } = useUser()

  const [showDeleteBox, setShowDeleteBox] = useState(false)

  // nothing to do here without an account
  if (!token) return <Navigate to='/login' replace />

  const handleUpdate = async () => {
    const trimmedRat = ratToken.trim()
    if (!trimmedRat) {
      showToast('Please input your Rat token first.', 'error')
      return
    }

    setBusy(true)
    try {
      const { success, error } = await updateRatToken(trimmedRat, token)
      if (success) {
        setRatToken('')
        // the new rat is pointless until the data is refreshed with it, so offer it right there
        showToast('Rat token updated successfully', 'success', 8000, {
          label: 'Refresh my commendations',
          onClick: refreshData
        })
      } else showToast(error || 'Failed to update rat token', 'error')
    } finally {
      setBusy(false)
    }
  }

  const refreshData = async () => {
    setBusy(true)
    try {
      const { data, error } = await refreshEmblems(token, false)
      if (data) {
        showToast('Data successfully refreshed!', 'success')
        await refreshScore() // header score would be stale otherwise
      } else showToast(error || 'Failed to refresh data', 'error')
    } finally {
      setBusy(false)
    }
  }

  const deleteUser = async () => {
    setBusy(true)
    try {
      const { success, error } = await deleteUserService(password, token)
      if (success) {
        showToast('Deletion successful.', 'success')
        // navigate first so the guard above doesn't bounce us to /login
        navigate('/')
        logout()
      } else {
        showToast(error || 'Failed to delete your profile.', 'error')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className='form-page'>
      <h2>Settings</h2>
      <div className='form-group'>
        <label htmlFor="ratToken">
          Update your Rat token here:
            <button
              type="button"
              className="info-button"
              onClick={() => setIsRatModalOpen(true)}
              title="What’s 'rat'?"
            >
              ?
            </button>
        </label>
        <input
          type="password"
          id="ratToken"
          placeholder='Input your Rat token here...'
          autoComplete='off'
          spellCheck={false}
          value={ratToken}
          onChange={(e) => setRatToken(e.target.value)}
        />
        <a 
          href="https://www.seaofthieves.com/profile/overview" 
          target="_blank" 
          rel="noopener noreferrer"
          className="profile-link"
        >Sea of Thieves profile page
        <img src={externalLinkIcon} alt="External link" className="external-link-icon" />
        </a>
      </div>
      <button onClick={handleUpdate} disabled={busy}>
        Update Rat
      </button>
      <button onClick={refreshData} disabled={busy}>
        Refresh my commendations
      </button>
      <button className='delete-button' onClick={() => setShowDeleteBox(!showDeleteBox)}>
        Delete my account and data
      </button>
      <div className={`delete-confirmation ${showDeleteBox ? 'visible' : ''}`}>
        <p>This action is irreversible. Your profile and data will be permanently deleted from this website.</p>
        <div className="form-group">
          <label htmlFor="password">Confirm your password:</label>
          <input
            type="password"
            id="password"
            autoComplete='off'
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button className='delete-button' onClick={deleteUser} disabled={busy}>
          Yes, delete
        </button>
      </div>
      <RatInfoModal isOpen={isRatModalOpen} onClose={() => setIsRatModalOpen(false)} />
    </section>
  )
}

export default Settings