import { Component, ErrorInfo, ReactNode } from 'react'
import './ErrorBoundary.scss'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

// Hey, future me: error boundaries can only be class components, this is the one place where it's fine
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ERROR BOUNDARY]', error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="error-boundary">
        <h2>Something broke on my end.</h2>
        <p>Reloading the page usually fixes it. If not, well, my bad, I guess.</p>
        <button onClick={() => window.location.reload()}>Reload the page</button>
      </div>
    )
  }
}

export default ErrorBoundary
