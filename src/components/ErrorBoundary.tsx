import { Component, type ErrorInfo, type ReactNode } from 'react'

type Props = { children: ReactNode }
type State = { hasError: boolean }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[BalanceUp] Uncaught error:', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="screen" style={{ display: 'grid', placeItems: 'center', textAlign: 'center', padding: '40px 20px' }}>
          <div>
            <h2 style={{ fontSize: '22px', marginBottom: '8px' }}>Something went wrong</h2>
            <p style={{ color: '#8d7893', marginBottom: '16px' }}>
              The app hit an unexpected error. Your data is safe in local storage.
            </p>
            <button
              type="button"
              className="gradient-btn"
              onClick={() => {
                this.setState({ hasError: false })
                window.location.href = '/home'
              }}
            >
              Back to Home
            </button>
          </div>
        </main>
      )
    }

    return this.props.children
  }
}
