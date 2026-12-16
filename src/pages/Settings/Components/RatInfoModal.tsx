import React, { useEffect, useId, useRef } from 'react'
import './RatInfoModal.scss'
import externalLinkIcon from '/assets/img/icons/external_link.svg'

const isChromium = /Chrome|Chromium|Edg|Brave/i.test(navigator.userAgent) // doesn't change, no need to recompute

interface RatInfoModalProps {
  isOpen: boolean
  onClose: () => void
}

const RatInfoModal: React.FC<RatInfoModalProps> = ({ isOpen, onClose }) => {
  const modalRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose) // so the effect below doesn't restart (and steal the focus back) every time the parent re-renders
  const titleId = useId()

  useEffect(() => {
    onCloseRef.current = onClose
  })

  // focus: in on open, kept inside while open, back to whatever opened it on close
  useEffect(() => {
    if (!isOpen) return

    const previouslyFocused = document.activeElement as HTMLElement | null
    modalRef.current?.focus()

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current()
        return
      }
      if (e.key !== 'Tab' || !modalRef.current) return

      // Tab / Shift+Tab wrap around instead of leaving the modal
      const focusable = modalRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement

      if (e.shiftKey && (active === first || active === modalRef.current)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      previouslyFocused?.focus()
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="rat-modal-overlay" onClick={onClose}>
      <div
        className="rat-modal"
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}>
        <h3 id={titleId}>What is the RAT token?</h3>
        <p>
          Sea of Thieves stores a <strong>rat</strong> cookie that allows browsers to fetch your
          in-game progress and data directly from your Pirate Profile.
        </p>

        <h4>Where to find it:</h4>
        <ol>
          <li>
            Open <a href="https://www.seaofthieves.com/profile/overview" target="_blank" rel="noopener noreferrer">
              your Sea of Thieves profile
            <img src={externalLinkIcon} alt="External link" className="external-link-icon" />
           </a> and log in to your account.
          </li>
          <li>Press <strong>F12</strong> to open Developer Tools.</li>
          <li>Go to the <strong>{isChromium ? 'Application' : 'Storage'}</strong> tab.</li>
          <li>Under <strong>Cookies</strong> → select <code>https://www.seaofthieves.com</code>.</li>
          <li>Find the cookie named <strong>rat</strong> and copy its value.</li>
          <li>Paste it into the field on the Settings page and press <strong>Update Rat</strong>.</li>
          <br/>
          <li>Beware - <strong>the RAT will expire</strong>, and needs an update every couple weeks.</li>
        </ol>

        <button className="okay-button" onClick={onClose}>Got it</button>
      </div>
    </div>
  )
}

export default RatInfoModal
