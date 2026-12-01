import { Component } from 'react';

/**
 * Catches render errors in a page so the whole app does not turn into a blank screen.
 * `resetKey` (the current path) clears the error when the user navigates elsewhere.
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Page crashed:', error, info?.componentStack);
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="error-state" role="alert">
        <h1>Something went wrong</h1>
        <p>Please reload the page. If it happens again, let us know via the contact form.</p>
        <button type="button" className="action-btn-yellow" onClick={() => window.location.reload()}>
          Reload page
        </button>
      </div>
    );
  }
}

export default ErrorBoundary;
