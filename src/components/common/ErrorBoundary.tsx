import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  message: string
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Ground Reality runtime error', error, info)
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="rounded-card border border-line bg-white p-6 shadow-card">
          <h1 className="text-lg font-semibold text-ink">Something went wrong</h1>
          <p className="mt-2 text-sm text-ink-muted">{this.state.message || 'An unexpected error occurred.'}</p>
        </div>
      )
    }
    return this.props.children
  }
}