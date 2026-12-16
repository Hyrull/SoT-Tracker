import './Toast.scss'

export interface ToastProps {
  content: string,
  duration?: number // has to be in ms, default is 3s / 3000ms. Only used for the fade animation - ToastContext owns the actual timer
  type?: 'success' | 'error' | 'info'
  action?: { label: string, onClick: () => void } // optional button, e.g. "Refresh now"
}

function Toast({ content, duration = 3000, type = 'success', action }: ToastProps) {
  return (
    <div className={`toast-container ${type} ${action ? 'has-action' : ''}`}
      style={{ ['--toast-duration' as string]: `${duration}ms` }}
      role={type === 'error' ? 'alert' : 'status'}
      aria-live={type === 'error' ? 'assertive' : 'polite'}
      >
      <div className="toast-message">{content}</div>
      {action && (
        <button type="button" className="toast-action" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  )
}

export default Toast
