import React from 'react';

// Without this, one error in one page leaves the whole site blank.
class ErrorBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error('Page error:', error, info?.componentStack);
  }

  componentDidUpdate(prev) {
    // going to another page gives it a fresh start
    if (this.state.failed && prev.resetKey !== this.props.resetKey) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" style={{ minHeight: '60vh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, margin: '0 0 8px' }}>This page could not be opened</h1>
          <p style={{ margin: '0 0 20px', opacity: 0.75 }}>Please reload. If it happens again, tell us which page it was.</p>
          <button type="button" onClick={() => window.location.reload()} style={{ background: '#16A34A', color: '#fff', border: 0, borderRadius: 10, padding: '12px 22px', fontWeight: 700, cursor: 'pointer' }}>
            Reload
          </button>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
