import { createContext, useContext, useState, useRef, ReactNode } from 'react'
import Toast from '../components/Toast/Toast'

type ToastType = 'success' | 'error' | 'info'

interface ToastAction {
  label: string
  onClick: () => void
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType, duration?: number, action?: ToastAction) => void
}

interface ToastState {
  id: number // new id = new <Toast> = the animation restarts
  message: string
  type: ToastType
  duration: number
  action?: ToastAction
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toast, setToast] = useState<ToastState | null>(null)
  const timerRef = useRef<number | undefined>(undefined) // the context owns the only timer
  const counterRef = useRef(0)

  const hideToast = () => {
    clearTimeout(timerRef.current)
    setToast(null)
  }

  const showToast = (message: string, type: ToastType = 'info', duration = 3000, action?: ToastAction) => {
    clearTimeout(timerRef.current) // otherwise the previous toast's timer would cut this one short
    counterRef.current += 1
    setToast({ id: counterRef.current, message, type, duration, action })
    timerRef.current = window.setTimeout(() => setToast(null), duration)
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <Toast
          key={toast.id}
          content={toast.message}
          type={toast.type}
          duration={toast.duration}
          action={toast.action && {
            label: toast.action.label,
            onClick: () => {
              toast.action?.onClick()
              hideToast()
            }
          }}
        />
      )}
    </ToastContext.Provider>
  )
}

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error("you aren't using useToast within a ToastProvider")
  return context
}
